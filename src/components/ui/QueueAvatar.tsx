import React from "react";

interface AvatarPersona {
  bg: string;
  shirt: string;
  skin: string;
  hair: string;
  blush: string;
  style: "bob" | "short" | "puff" | "side" | "glasses";
}

const PERSONAS: AvatarPersona[] = [
  {
    bg: "#E5F4F6",
    shirt: "#167D8D",
    skin: "#F4C2A1",
    hair: "#1E293B",
    blush: "#F472B6",
    style: "bob",
  },
  {
    bg: "#FEF3C7",
    shirt: "#0F4C5C",
    skin: "#D99B72",
    hair: "#2D1E17",
    blush: "#FB7185",
    style: "glasses",
  },
  {
    bg: "#E0E7FF",
    shirt: "#2B6CB0",
    skin: "#FAD6BF",
    hair: "#7C3E24",
    blush: "#F472B6",
    style: "side",
  },
  {
    bg: "#DCFCE7",
    shirt: "#15803D",
    skin: "#A66A46",
    hair: "#171717",
    blush: "#E11D48",
    style: "puff",
  },
  {
    bg: "#FCE7F3",
    shirt: "#071B2B",
    skin: "#EEC0A0",
    hair: "#3B261D",
    blush: "#FB7185",
    style: "short",
  },
];

const SIZE_CLASSES = {
  sm: "size-8",
  md: "size-10",
  lg: "size-12",
} as const;

export function QueueAvatar({
  index = 0,
  isYou = false,
  size = "md",
  label,
  showPosition,
  className = "",
}: {
  index?: number;
  isYou?: boolean;
  size?: "sm" | "md" | "lg";
  label?: string;
  showPosition?: number;
  className?: string;
}) {
  const persona = PERSONAS[((index % PERSONAS.length) + PERSONAS.length) % PERSONAS.length];

  return (
    <div
      title={label}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full transition-transform duration-200 ease-out hover:-translate-y-1 hover:scale-110 hover:z-20 ${SIZE_CLASSES[size]} ${className}`}
    >
      <div
        className={`size-full rounded-full overflow-hidden shadow-[0_2px_8px_rgba(7,27,43,0.10)] ${
          isYou
            ? "bg-gradient-to-br from-[#071B2B] via-[#0E4A59] to-[#167D8D] ring-2 ring-[#B9E4E8]"
            : "ring-2 ring-[#FFFFFF]"
        }`}
      >
        {isYou ? (
          <svg
            viewBox="0 0 40 40"
            fill="none"
            aria-label={label ?? "Você"}
            className="size-full block"
          >
            {/* Ombros */}
            <path d="M8 40C8.8 31.6 13.8 27.6 20 27.6C26.2 27.6 31.2 31.6 32 40Z" fill="#B9E4E8" />
            {/* Cabelo */}
            <path
              d="M11.6 17.6C11.6 11.8 15.3 8.2 20.1 8.2C25 8.2 28.4 11.7 28.4 17.6C28.4 15.2 26.2 13.4 23.2 13.5C20.2 13.6 18.2 11.9 16.5 13.8C14.7 15.8 12.8 15.8 11.6 17.6Z"
              fill="#E5F4F6"
            />
            {/* Rosto */}
            <ellipse cx="20" cy="18.8" rx="7.6" ry="8.1" fill="#F8D2B7" />
            {/* Bochechas */}
            <ellipse cx="15.3" cy="20.6" rx="1.6" ry="1.0" fill="#FB7185" fillOpacity="0.35" />
            <ellipse cx="24.7" cy="20.6" rx="1.6" ry="1.0" fill="#FB7185" fillOpacity="0.35" />
            {/* Olhos expressivos */}
            <circle cx="17.1" cy="18.4" r="1.35" fill="#071B2B" />
            <circle cx="16.65" cy="17.95" r="0.45" fill="#FFFFFF" />
            <circle cx="22.9" cy="18.4" r="1.35" fill="#071B2B" />
            <circle cx="22.45" cy="17.95" r="0.45" fill="#FFFFFF" />
            {/* Sorriso */}
            <path
              d="M17.3 21.8C18.1 22.9 19 23.3 20 23.3C21 23.3 21.9 22.9 22.7 21.8"
              stroke="#071B2B"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 40 40"
            fill="none"
            aria-label={label ?? `Pessoa ${index + 1} na fila`}
            className="size-full block"
          >
            <circle cx="20" cy="20" r="20" fill={persona.bg} />

            {/* Cabelo de trás para estilos volumosos */}
            {persona.style === "bob" && (
              <path
                d="M10.5 23C10.5 13 14.3 8.5 20 8.5C25.7 8.5 29.5 13 29.5 23C29.5 25.5 28 27 26.5 27H13.5C12 27 10.5 25.5 10.5 23Z"
                fill={persona.hair}
              />
            )}
            {persona.style === "puff" && (
              <>
                <circle cx="20" cy="10.5" r="5.2" fill={persona.hair} />
                <circle cx="13.5" cy="14" r="4" fill={persona.hair} />
                <circle cx="26.5" cy="14" r="4" fill={persona.hair} />
              </>
            )}

            {/* Ombros / roupa */}
            <path
              d="M8.5 40C9.4 31.8 14 27.8 20 27.8C26 27.8 30.6 31.8 31.5 40Z"
              fill={persona.shirt}
            />
            <path
              d="M16.8 27.8C17.4 29.5 18.6 30.3 20 30.3C21.4 30.3 22.6 29.5 23.2 27.8H16.8Z"
              fill="#FFFFFF"
              fillOpacity="0.28"
            />

            {/* Orelhinhas */}
            <circle cx="12.2" cy="19.3" r="1.8" fill={persona.skin} />
            <circle cx="27.8" cy="19.3" r="1.8" fill={persona.skin} />

            {/* Cabeça */}
            <ellipse cx="20" cy="18.8" rx="7.6" ry="8.1" fill={persona.skin} />

            {/* Cabelo frontal por persona */}
            {persona.style === "bob" && (
              <path
                d="M12.2 17.2C12.8 12.2 15.8 9.8 20 9.8C24.2 9.8 27.2 12.2 27.8 17.2C25.5 14.5 23 13.7 20 14.6C17.2 13.7 14.5 14.5 12.2 17.2Z"
                fill={persona.hair}
              />
            )}
            {persona.style === "short" && (
              <path
                d="M12.3 17.6C12.2 11.6 15.8 9.2 20 9.2C24.4 9.2 27.8 11.7 27.7 17.6C26.5 14.4 23.8 13.1 20 13.1C16.2 13.1 13.5 14.4 12.3 17.6Z"
                fill={persona.hair}
              />
            )}
            {persona.style === "side" && (
              <path
                d="M12.2 17.6C12.1 11.6 15.5 9 20.4 9C24.8 9 28 11.8 27.8 17C25.5 14.4 21.8 12.9 18 14.3C15.5 15.2 13.8 15.9 12.2 17.6Z"
                fill={persona.hair}
              />
            )}
            {persona.style === "puff" && (
              <path
                d="M12.5 16.5C13.3 11.8 16.2 10 20 10C23.8 10 26.7 11.8 27.5 16.5C25.2 13.8 22.8 13.1 20 13.1C17.2 13.1 14.8 13.8 12.5 16.5Z"
                fill={persona.hair}
              />
            )}
            {persona.style === "glasses" && (
              <path
                d="M12.4 16.9C12.8 11.5 16.1 9.5 20 9.5C23.9 9.5 27.2 11.5 27.6 16.9C25.5 14.4 23.2 13.2 20 13.2C16.8 13.2 14.5 14.4 12.4 16.9Z"
                fill={persona.hair}
              />
            )}

            {/* Bochechas rosadas */}
            <ellipse
              cx="15.3"
              cy="20.6"
              rx="1.6"
              ry="1.0"
              fill={persona.blush}
              fillOpacity="0.28"
            />
            <ellipse
              cx="24.7"
              cy="20.6"
              rx="1.6"
              ry="1.0"
              fill={persona.blush}
              fillOpacity="0.28"
            />

            {/* Olhos + brilho */}
            <circle cx="17.1" cy="18.3" r="1.3" fill="#071B2B" />
            <circle cx="16.65" cy="17.85" r="0.45" fill="#FFFFFF" />
            <circle cx="22.9" cy="18.3" r="1.3" fill="#071B2B" />
            <circle cx="22.45" cy="17.85" r="0.45" fill="#FFFFFF" />

            {/* Óculos charmoso para uma das personas */}
            {persona.style === "glasses" && (
              <g stroke="#071B2B" strokeWidth="1.15" strokeLinecap="round">
                <circle cx="17.1" cy="18.3" r="2.65" fill="#FFFFFF" fillOpacity="0.18" />
                <circle cx="22.9" cy="18.3" r="2.65" fill="#FFFFFF" fillOpacity="0.18" />
                <line x1="19.75" y1="18.3" x2="20.25" y2="18.3" />
              </g>
            )}

            {/* Sorriso gentil */}
            <path
              d="M17.5 21.8C18.3 22.8 19.1 23.2 20 23.2C20.9 23.2 21.7 22.8 22.5 21.8"
              stroke="#071B2B"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {typeof showPosition === "number" && (
        <span className="absolute -bottom-1 -right-1 size-[18px] rounded-full bg-[#FFFFFF] border border-[rgba(7,27,43,0.14)] text-[10px] font-bold text-[#071B2B] flex items-center justify-center tabular-nums shadow-sm">
          {showPosition}
        </span>
      )}
    </div>
  );
}
