// The name is written under the basmala; the docked logo then takes over in the same place.
export default function PenSplash({ onWritten }) {
  return (
    <img
      src="/mz-logo.svg"
      alt=""
      className="splash-logo"
      draggable="false"
      onAnimationEnd={onWritten}
    />
  );
}
