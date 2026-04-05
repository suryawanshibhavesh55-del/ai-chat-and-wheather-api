/**
 * Animated aurora background — positioned fixed behind all content.
 */
export default function AuroraBackground() {
  return (
    <div className="bg-aurora" aria-hidden="true">
      <div className="aurora-orb aurora-orb--1"></div>
      <div className="aurora-orb aurora-orb--2"></div>
      <div className="aurora-orb aurora-orb--3"></div>
      <div className="bg-grid"></div>
    </div>
  );
}
