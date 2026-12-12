type Card = {
  kind: "site" | "post";
  title: string;
  subtitle: string;
};

const blue = "#185ee6";
const balancedText = { textWrap: "balance" };

function titleSize(length: number) {
  if (length <= 22) return 84;
  if (length <= 48) return 68;
  if (length <= 85) return 56;
  if (length <= 132) return 44;
  return 36;
}

export function previewCard({ kind, title, subtitle }: Card) {
  const fontSize = titleSize(title.length);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        backgroundColor: "#f6f8fc",
        fontFamily: "IBM Plex Mono",
        fontWeight: 400,
        textAlign: "center",
      }}
    >
      <div style={{ display: "flex", marginBottom: 42 }}>
        <svg width="1200" height="120" viewBox="0 0 1200 120" fill="none">
          <g stroke="#a2bbdf" strokeWidth="1.5">
            <path d="M0 12 H300 C400 12 360 42 460 42 H740 C840 42 800 12 900 12 H1200" />
            <path d="M160 60 H1040" />
            <path d="M0 108 H220 C320 108 280 78 380 78 H820 C920 78 880 108 980 108 H1200" />
            <circle cx="160" cy="60" r="4" fill="white" />
            <circle cx="1040" cy="60" r="4" fill="white" />
          </g>
          <path
            d="M264 12 h36 M792 78 h28"
            stroke={blue}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 548,
            width: 104,
            height: 104,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "white",
            border: "1px solid #dfe8f6",
            borderRadius: 28,
            boxShadow: "0 10px 24px rgba(40, 90, 175, 0.16)",
          }}
        >
          <svg
            width="56"
            height="56"
            viewBox="0 0 24 24"
            fill="none"
            stroke={blue}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d={
                kind === "site"
                  ? "M6 7 1 12 6 17 M18 7 23 12 18 17 M14 3 10 21"
                  : "M3 21 4 16 17 3 Q18 2 19 3 L21 5 Q22 6 21 7 L8 20 Z M15 5 19 9 M13 21 H21"
              }
            />
          </svg>
        </div>
      </div>
      <div
        style={{
          ...balancedText,
          maxWidth: 1040,
          color: "#202631",
          fontSize,
          letterSpacing: -0.055 * fontSize,
          lineHeight: 1.12,
          wordBreak: "break-word",
          lineClamp: Math.floor(300 / (fontSize * 1.12)),
        }}
      >
        {title}
      </div>
      <div
        style={{
          ...balancedText,
          marginTop: 28,
          maxWidth: 920,
          fontSize: 28,
          lineHeight: 1.45,
          color: kind === "site" ? "#515e72" : blue,
          fontWeight: kind === "site" ? 400 : 600,
        }}
      >
        {subtitle}
      </div>
    </div>
  );
}
