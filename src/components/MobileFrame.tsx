import React from 'react';

interface MobileFrameProps {
  children: React.ReactNode;
  roleLabel?: string;
  onSwitchRole?: () => void;
}

/**
 * Renders mobile-first 390x844 experience cleanly on mobile screens
 * and neatly centered inside a crisp white device frame on desktop viewports.
 */
export const MobileFrame: React.FC<MobileFrameProps> = ({
  children,
  roleLabel,
  onSwitchRole,
}) => {
  return (
    <div className="h-[100dvh] md:h-auto md:min-h-screen w-full bg-page flex flex-col items-center justify-start md:justify-center md:py-5 md:px-4 overflow-hidden md:overflow-visible transition-colors">
      {roleLabel && (
        <div className="hidden md:flex w-[390px] items-center justify-between mb-2 px-1">
          <span className="text-[11px] font-medium text-muted">
            JanRakshak Mobile Preview · {roleLabel}
          </span>
          {onSwitchRole && (
            <button
              type="button"
              onClick={onSwitchRole}
              className="text-[11px] font-semibold text-active-text hover:underline whitespace-nowrap"
            >
              Switch Role
            </button>
          )}
        </div>
      )}
      <div className="w-full md:w-[390px] h-full md:h-[820px] min-h-0 bg-surface md:rounded-[34px] md:border md:border-subtle md:shadow-xl flex flex-col overflow-hidden relative transition-colors">
        {children}
      </div>
    </div>
  );
};
