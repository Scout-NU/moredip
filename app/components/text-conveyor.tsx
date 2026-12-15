
import ConveyorTrack from "./conveyor-track";

type TextConveyorProps = {
  text: string;
  background?: string;
  color?: string;
};

export default function TextConveyor({
  text,
  background = "#F94513",
  color = "#FFD208",
}: TextConveyorProps) {
  return (
    <div
      className="text-conveyor"
      style={{ backgroundColor: background, color }}
    >
      <ConveyorTrack className="text-conveyor-track">
        {[0, 1].map((group) => (
          <div className="text-conveyor-group" key={group} aria-hidden="true">
            {Array.from({ length: 8 }).map((_, index) => (
              <span className="text-conveyor-item" key={index}>
                {text}
              </span>
            ))}
          </div>
        ))}
      </ConveyorTrack>
    </div>
  );
}