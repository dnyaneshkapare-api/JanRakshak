import { useCallback, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  ActiveDispatch,
  AmbulanceCareTier,
  AmbulanceUnit,
  AmbulanceVehicleType,
  AppStateSnapshot,
  CitizenProfile,
  DocVerificationStatus,
  EmergencyCondition,
  InsuranceMode,
  LatLng,
  OwnershipTier,
  PaymentMethod,
} from '../shared/types';
import { SEED_OFFLINE_DIRECTORY } from '../shared/offlineDirectory';

export function useJanRakshakState() {
  const [state, setState] = useState<AppStateSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [incomingAlert, setIncomingAlert] = useState<{
    dispatchId: string;
    hospitalId: string;
    patientName: string;
    etaMinutes: number;
    priority: string;
    reservedBedCode: string;
  } | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Unable to load dispatch server state');
      const data = (await res.json()) as AppStateSnapshot;
      setState(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Offline mode active');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBootstrap();

    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 8,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('request:sync');
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('state:snapshot', (snapshot: AppStateSnapshot) => {
      setState(snapshot);
      setLoading(false);
      setError(null);
    });

    socket.on(
      'ambulance:locations',
      (
        updates: Array<{
          id: string;
          location: LatLng;
          heading: number;
          status: AmbulanceUnit['status'];
          etaMinutes: number;
        }>
      ) => {
        setState((prev) => {
          if (!prev) return prev;
          const byId: Record<string, (typeof updates)[number]> = {};
          for (const u of updates) byId[u.id] = u;
          return {
            ...prev,
            ambulances: prev.ambulances.map((a) =>
              byId[a.id]
                ? {
                    ...a,
                    location: byId[a.id].location,
                    heading: byId[a.id].heading,
                    status: byId[a.id].status,
                    etaMinutes: byId[a.id].etaMinutes,
                  }
                : a
            ),
          };
        });
      }
    );

    socket.on('hospital:incoming_alert', (payload) => {
      setIncomingAlert(payload);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [fetchBootstrap]);

  const bookDispatch = useCallback(
    async (payload: {
      pickupAddress: string;
      pickupLocation: LatLng;
      condition: EmergencyCondition;
      patientCount: number;
      requestedTier: AmbulanceCareTier;
      requestedVehicleType?: AmbulanceVehicleType;
      preferredHospitalId?: string;
      preferredOwnership?: OwnershipTier;
    }): Promise<ActiveDispatch> => {
      const res = await fetch('/api/dispatch/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Booking failed' }));
        throw new Error(err.error || 'Booking failed');
      }
      return (await res.json()) as ActiveDispatch;
    },
    []
  );

  const selectHospital = useCallback(async (dispatchId: string, hospitalId: string) => {
    const res = await fetch(`/api/dispatch/${dispatchId}/select-hospital`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hospitalId }),
    });
    if (!res.ok) throw new Error('Unable to reserve hospital bed');
    return (await res.json()) as ActiveDispatch;
  }, []);

  const cancelDispatch = useCallback(async (dispatchId: string) => {
    const res = await fetch(`/api/dispatch/${dispatchId}/cancel`, {
      method: 'POST',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Cancellation window closed' }));
      throw new Error(err.error || 'Cancellation window closed');
    }
    return res.json() as Promise<{ cancelled: boolean; dispatchId: string }>;
  }, []);

  const updateDispatchStatus = useCallback(
    async (dispatchId: string, status: ActiveDispatch['status']) => {
      const res = await fetch(`/api/dispatch/${dispatchId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Unable to update trip status');
      return (await res.json()) as ActiveDispatch;
    },
    []
  );

  const declineDispatch = useCallback(
    async (dispatchId: string, ambulanceId: string, reason?: string) => {
      const res = await fetch(`/api/dispatch/${dispatchId}/decline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ambulanceId, reason }),
      });
      if (!res.ok) throw new Error('Unable to forward dispatch');
      return res.json();
    },
    []
  );

  const sendMessage = useCallback(
    async (dispatchId: string, sender: 'citizen' | 'emt', text: string) => {
      await fetch(`/api/dispatch/${dispatchId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender, text }),
      });
    },
    []
  );

  const completePayment = useCallback(
    async (dispatchId: string, paymentMethod?: PaymentMethod) => {
      const res = await fetch(`/api/dispatch/${dispatchId}/complete-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod }),
      });
      if (!res.ok) throw new Error('Unable to settle trip');
      return (await res.json()) as ActiveDispatch;
    },
    []
  );

  const updateProfile = useCallback(async (profile: Partial<CitizenProfile>) => {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    if (!res.ok) throw new Error('Unable to save profile');
    return (await res.json()) as CitizenProfile;
  }, []);

  const registerOperator = useCallback(
    async (payload: {
      mobile: string;
      vehiclePlate: string;
      ownership: OwnershipTier;
      careTier: AmbulanceCareTier;
      vehicleType: AmbulanceVehicleType;
      driverName: string;
      zone: AmbulanceUnit['zone'];
    }) => {
      const res = await fetch('/api/operator/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Registration failed');
      return (await res.json()) as AmbulanceUnit;
    },
    []
  );

  const updateHospitalBeds = useCallback(
    async (
      hospitalId: string,
      payload: { deltaIcu?: number; deltaGeneral?: number; insuranceAccepted?: InsuranceMode }
    ) => {
      const res = await fetch(`/api/hospital/${hospitalId}/beds`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to update beds');
      return res.json();
    },
    []
  );

  const updateDocVerification = useCallback(
    async (
      dispatchId: string,
      payload: { docId?: string; status?: DocVerificationStatus; note?: string; preApproveAdmission?: boolean }
    ) => {
      const res = await fetch(`/api/verification/${dispatchId}/doc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Verification update failed');
      return res.json();
    },
    []
  );

  const triggerSim = useCallback(
    async (action: 'road-closure' | 'surge' | 'traffic-spike' | 'duty-refusal' | 'reset', body?: Record<string, unknown>) => {
      const res = await fetch(`/api/sim/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Simulation error' }));
        throw new Error(err.error || 'Simulation error');
      }
      return res.json();
    },
    []
  );

  const setOperatorAvailability = useCallback(
    async (ambulanceId: string, available: boolean) => {
      const res = await fetch(`/api/operator/${ambulanceId}/availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unable to update availability' }));
        throw new Error(err.error || 'Unable to update availability');
      }
      return (await res.json()) as AmbulanceUnit;
    },
    []
  );

  const selectDispatchRoute = useCallback(async (dispatchId: string, routeId: string) => {
    const res = await fetch(`/api/dispatch/${dispatchId}/select-route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ routeId }),
    });
    if (!res.ok) throw new Error('Unable to switch route');
    return (await res.json()) as ActiveDispatch;
  }, []);

  const payDriverFromHospital = useCallback(async (dispatchId: string, method?: string) => {
    const res = await fetch(`/api/dispatch/${dispatchId}/hospital-payout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method }),
    });
    if (!res.ok) throw new Error('Unable to settle driver payout');
    return (await res.json()) as ActiveDispatch;
  }, []);

  // Keep offline directory warm in localStorage on boot
  useEffect(() => {
    try {
      if (!localStorage.getItem('janrakshak_offline_directory_v1')) {
        localStorage.setItem('janrakshak_offline_directory_v1', JSON.stringify(SEED_OFFLINE_DIRECTORY));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    state,
    connected,
    loading,
    error,
    incomingAlert,
    clearIncomingAlert: () => setIncomingAlert(null),
    refetch: fetchBootstrap,
    bookDispatch,
    cancelDispatch,
    selectHospital,
    updateDispatchStatus,
    declineDispatch,
    sendMessage,
    completePayment,
    updateProfile,
    registerOperator,
    updateHospitalBeds,
    updateDocVerification,
    setOperatorAvailability,
    selectDispatchRoute,
    payDriverFromHospital,
    triggerSim,
  };
}
