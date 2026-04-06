import { ReactNode } from 'react';

type CalloutType = 'info' | 'warning' | 'success' | 'danger' | 'tip';

// Muted ink colours — readable on the paper background
const borderColor: Record<CalloutType, string> = {
  info:    '#4a7c9e',
  warning: '#9e7a3a',
  success: '#4a7a54',
  danger:  '#c4502c',
  tip:     '#7a5a9e',
};

const label: Record<CalloutType, string> = {
  info:    'Note',
  warning: 'Warning',
  success: 'Note',
  danger:  'Caution',
  tip:     'Tip',
};

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}

export default function Callout({ type = 'info', title, children }: CalloutProps) {
  const color = borderColor[type];

  return (
    <div
      style={{
        borderLeft: `2px solid ${color}`,
        paddingLeft: '1rem',
        margin: '1.75rem 0',
      }}
    >
      <p
        style={{
          fontSize: '0.7rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color,
          marginBottom: '0.3rem',
        }}
      >
        {title ?? label[type]}
      </p>
      <div style={{ fontSize: '0.925rem', color: '#a8a7a0', lineHeight: 1.7 }}>
        {children}
      </div>
    </div>
  );
}
