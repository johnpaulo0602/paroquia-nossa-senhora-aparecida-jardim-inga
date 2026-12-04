import styles from './SaoPedroIllustration.module.css'

/**
 * São Pedro at the golden gate of heaven, scratching his head with the keys in his hand while
 * he runs a finger down the register: the 404 and missing-content illustration.
 *
 * Source: docs/design/sao-pedro-404.svg. Inline (not an <img>) so the page's CSS drives the
 * colours (design tokens) and the animation, which stops under `prefers-reduced-motion`.
 */
export function SaoPedroIllustration({ className }: { className?: string }) {
  return (
    <svg
      aria-label="Ilustração: São Pedro diante do portão dourado do céu, com um molho de chaves na mão, coçando a cabeça enquanto procura num livro de registros"
      className={className ? `${styles.root} ${className}` : styles.root}
      focusable="false"
      role="img"
      viewBox="0 0 560 480"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect className={styles.fillBlue50} width="560" height="480" rx="24" />
      <g className={styles.cloud} data-motion="cloud">
        <g className={styles.fillBlue100} transform="translate(70 96) scale(0.8)">
          <circle cx="0" cy="0" r="22" />
          <circle cx="26" cy="-10" r="28" />
          <circle cx="58" cy="-2" r="22" />
          <rect x="-22" y="0" width="102" height="22" rx="11" />
        </g>
        <g className={styles.fillBlue100} transform="translate(430 64) scale(0.6)">
          <circle cx="0" cy="0" r="22" />
          <circle cx="26" cy="-10" r="28" />
          <circle cx="58" cy="-2" r="22" />
          <rect x="-22" y="0" width="102" height="22" rx="11" />
        </g>
      </g>
      <circle className={styles.fillGold300} cx="70" cy="300" r="3" />
      <circle className={styles.fillGold300} cx="520" cy="250" r="3" />
      <circle className={styles.fillGold300} cx="300" cy="80" r="2.5" />
      {/* portão */}
      <g>
        <rect
          className={`${styles.fillPaper} ${styles.strokeLine}`}
          x="352"
          y="140"
          width="30"
          height="284"
          rx="6"
          strokeWidth="2"
        />
        <rect
          className={`${styles.fillPaper} ${styles.strokeLine}`}
          x="500"
          y="140"
          width="30"
          height="284"
          rx="6"
          strokeWidth="2"
        />
        <rect
          className={`${styles.fillPaper} ${styles.strokeLine}`}
          x="346"
          y="128"
          width="42"
          height="16"
          rx="4"
          strokeWidth="2"
        />
        <rect
          className={`${styles.fillPaper} ${styles.strokeLine}`}
          x="494"
          y="128"
          width="42"
          height="16"
          rx="4"
          strokeWidth="2"
        />
        <path
          className={styles.strokeGold500}
          d="M382 150 Q441 70 500 150"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect className={styles.fillGold500} x="384" y="128" width="6" height="292" rx="2" />
        <circle className={styles.fillGold500} cx="387" cy="124" r="5" />
        <rect className={styles.fillGold500} x="403" y="128" width="6" height="292" rx="2" />
        <circle className={styles.fillGold500} cx="406" cy="124" r="5" />
        <rect className={styles.fillGold500} x="422" y="128" width="6" height="292" rx="2" />
        <circle className={styles.fillGold500} cx="425" cy="124" r="5" />
        <rect className={styles.fillGold500} x="441" y="128" width="6" height="292" rx="2" />
        <circle className={styles.fillGold500} cx="444" cy="124" r="5" />
        <rect className={styles.fillGold500} x="460" y="128" width="6" height="292" rx="2" />
        <circle className={styles.fillGold500} cx="463" cy="124" r="5" />
        <rect className={styles.fillGold500} x="479" y="128" width="6" height="292" rx="2" />
        <circle className={styles.fillGold500} cx="482" cy="124" r="5" />
        <rect className={styles.fillGold500} x="498" y="128" width="6" height="292" rx="2" />
        <circle className={styles.fillGold500} cx="501" cy="124" r="5" />
        <rect className={styles.fillGold500} x="382" y="240" width="118" height="6" />
        <rect className={styles.fillGold500} x="382" y="330" width="118" height="6" />
        <rect className={styles.fillGold700} x="433" y="268" width="16" height="22" rx="3" />
        <rect className={styles.fillNavy800} x="411" y="96" width="60" height="28" rx="8" />
        <text
          className={styles.fillPaper}
          x="441"
          y="116"
          textAnchor="middle"
          fontFamily="Poppins, Arial, sans-serif"
          fontSize="16"
          fontWeight="600"
        >
          404
        </text>
      </g>
      {/* púlpito com o livro */}
      <g>
        <rect className={styles.fillNavy800} x="320" y="330" width="14" height="86" rx="3" />
        <ellipse className={styles.fillNavy800} cx="327" cy="418" rx="36" ry="7" />
        <path className={styles.fillNavy800} d="M266 262 L388 262 L380 334 L274 334 Z" />
        <rect
          className={`${styles.fillPaper} ${styles.strokeLine}`}
          x="274"
          y="256"
          width="52"
          height="70"
          rx="4"
          strokeWidth="1.5"
        />
        <rect
          className={`${styles.fillPaper} ${styles.strokeLine}`}
          x="328"
          y="256"
          width="52"
          height="70"
          rx="4"
          strokeWidth="1.5"
        />
        <g className={styles.fillLine}>
          <rect x="283" y="270" width="34" height="4" rx="2" />
          <rect x="283" y="282" width="28" height="4" rx="2" />
          <rect x="283" y="294" width="34" height="4" rx="2" />
          <rect x="283" y="306" width="22" height="4" rx="2" />
          <rect x="337" y="270" width="34" height="4" rx="2" />
          <rect x="337" y="282" width="30" height="4" rx="2" />
          <rect x="337" y="294" width="34" height="4" rx="2" />
          <rect x="337" y="306" width="26" height="4" rx="2" />
        </g>
        <path className={styles.strokeLine} d="M327 258 L327 326" strokeWidth="2" />
      </g>
      {/* São Pedro */}
      <g>
        <circle
          className={styles.strokeGold500}
          cx="190"
          cy="168"
          r="46"
          fill="none"
          strokeWidth="5"
          opacity="0.9"
        />
        <path
          className={styles.fillNavy600}
          d="M150 228 Q190 212 230 228 L262 412 Q190 428 118 412 Z"
        />
        <path
          className={styles.fillGold300}
          d="M152 230 Q200 288 246 352 L258 404 Q244 410 228 408 Q200 330 150 262 Z"
        />
        <path className={styles.fillSkinShade} d="M176 212 L204 212 L200 230 L180 230 Z" />
        <ellipse
          className={`${styles.fillHair} ${styles.strokeLine}`}
          cx="160"
          cy="174"
          rx="9"
          ry="15"
          strokeWidth="1.5"
        />
        <ellipse
          className={`${styles.fillHair} ${styles.strokeLine}`}
          cx="220"
          cy="174"
          rx="9"
          ry="15"
          strokeWidth="1.5"
        />
        <circle className={styles.fillSkin} cx="190" cy="172" r="31" />
        <path
          className={`${styles.fillHair} ${styles.strokeLine}`}
          d="M162 184 Q166 226 190 230 Q214 226 218 184 Q206 198 190 199 Q174 198 162 184 Z"
          strokeWidth="1.5"
        />
        <path
          className={styles.strokeLine}
          d="M180 194 Q190 189 200 194"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle className={styles.fillNavy950} cx="180" cy="172" r="3.2" />
        <circle className={styles.fillNavy950} cx="202" cy="170" r="3.2" />
        <path
          className={styles.strokeNavy950}
          d="M173 161 L186 162"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          className={styles.strokeNavy950}
          d="M196 156 Q203 151 210 157"
          fill="none"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          className={styles.strokeSkinShade}
          d="M190 174 Q186 182 191 184"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          className={styles.strokeNavy950}
          d="M186 190 Q190 188 195 191"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse className={styles.fillGold700} cx="174" cy="418" rx="14" ry="5" />
        <ellipse className={styles.fillGold700} cx="206" cy="418" rx="14" ry="5" />
        {/* braço que coça a cabeça, com as chaves */}
        <path
          className={styles.strokeNavy600}
          d="M156 246 Q112 224 146 164"
          fill="none"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <g className={styles.keys} data-motion="keys">
          <circle
            className={styles.strokeGold700}
            cx="144"
            cy="174"
            r="14"
            fill="none"
            strokeWidth="5"
          />
          <g transform="rotate(26 140 184)">
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="136"
              y="190"
              width="8"
              height="62"
              rx="3"
              strokeWidth="1.6"
            />
            <circle
              className={`${styles.fillGold300} ${styles.strokeGold700}`}
              cx="140"
              cy="186"
              r="10"
              strokeWidth="4"
            />
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="144"
              y="236"
              width="12"
              height="6"
              rx="1.5"
              strokeWidth="1.4"
            />
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="144"
              y="245"
              width="8"
              height="6"
              rx="1.5"
              strokeWidth="1.4"
            />
          </g>
          <g transform="rotate(4 144 186)">
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="140"
              y="192"
              width="8"
              height="62"
              rx="3"
              strokeWidth="1.6"
            />
            <circle
              className={`${styles.fillGold300} ${styles.strokeGold700}`}
              cx="144"
              cy="188"
              r="10"
              strokeWidth="4"
            />
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="148"
              y="238"
              width="12"
              height="6"
              rx="1.5"
              strokeWidth="1.4"
            />
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="148"
              y="247"
              width="8"
              height="6"
              rx="1.5"
              strokeWidth="1.4"
            />
          </g>
          <g transform="rotate(-20 150 184)">
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="146"
              y="190"
              width="8"
              height="62"
              rx="3"
              strokeWidth="1.6"
            />
            <circle
              className={`${styles.fillGold300} ${styles.strokeGold700}`}
              cx="150"
              cy="186"
              r="10"
              strokeWidth="4"
            />
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="154"
              y="236"
              width="12"
              height="6"
              rx="1.5"
              strokeWidth="1.4"
            />
            <rect
              className={`${styles.fillGold500} ${styles.strokeGold700}`}
              x="154"
              y="245"
              width="8"
              height="6"
              rx="1.5"
              strokeWidth="1.4"
            />
          </g>
        </g>
        <circle className={styles.fillSkin} cx="152" cy="156" r="11" />
        <path
          className={styles.strokeBlue500}
          d="M140 136 Q146 130 154 132"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          className={styles.strokeBlue500}
          d="M134 146 Q138 140 144 140"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* braço que corre o dedo pela lista */}
        <g className={styles.arm} data-motion="arm">
          <path
            className={styles.strokeNavy600}
            d="M228 246 Q256 286 290 280"
            fill="none"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <circle className={styles.fillSkin} cx="294" cy="279" r="9" />
          <rect className={styles.fillSkin} x="296" y="273" width="12" height="5" rx="2.5" />
        </g>
      </g>
      <text
        className={`${styles.question} ${styles.fillBlue500}`}
        data-motion="question"
        x="236"
        y="132"
        fontFamily="Poppins, Arial, sans-serif"
        fontSize="44"
        fontWeight="600"
      >
        ?
      </text>
      {/* nuvens da frente */}
      <g className={styles.fillPaper}>
        <g className={styles.fillPaper} transform="translate(20 446) scale(1.1)">
          <circle cx="0" cy="0" r="22" />
          <circle cx="26" cy="-10" r="28" />
          <circle cx="58" cy="-2" r="22" />
          <rect x="-22" y="0" width="102" height="22" rx="11" />
        </g>
        <g className={styles.fillPaper} transform="translate(150 452) scale(1.2)">
          <circle cx="0" cy="0" r="22" />
          <circle cx="26" cy="-10" r="28" />
          <circle cx="58" cy="-2" r="22" />
          <rect x="-22" y="0" width="102" height="22" rx="11" />
        </g>
        <g className={styles.fillPaper} transform="translate(300 448) scale(1.05)">
          <circle cx="0" cy="0" r="22" />
          <circle cx="26" cy="-10" r="28" />
          <circle cx="58" cy="-2" r="22" />
          <rect x="-22" y="0" width="102" height="22" rx="11" />
        </g>
        <g className={styles.fillPaper} transform="translate(440 452) scale(1.15)">
          <circle cx="0" cy="0" r="22" />
          <circle cx="26" cy="-10" r="28" />
          <circle cx="58" cy="-2" r="22" />
          <rect x="-22" y="0" width="102" height="22" rx="11" />
        </g>
        <rect x="0" y="452" width="560" height="28" />
      </g>
    </svg>
  )
}
