import { useState } from 'react';

export function CurrentGovernanceDiagram() {
  const [view, setView] = useState<'analytical' | 'reference'>('analytical');

  return (
    <div className="bg-[#FAF8F4] border border-[#D6CCBC] rounded p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#E5DDD0]">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#1A1816]">
            Current Federal &amp; Crown Governance Structure
          </h3>
          <p className="text-xs text-[#6A6158] mt-0.5">
            Under the 1867 framework, Indigenous nations are treated as a federal portfolio rather than co-sovereign treaty partners.
          </p>
        </div>

        <div className="inline-flex p-0.5 bg-[#EBE5DA] rounded border border-[#D6CCBC]">
          <button
            type="button"
            onClick={() => setView('analytical')}
            className={`px-3 py-1 text-xs font-medium rounded-[3px] cursor-pointer whitespace-nowrap ${
              view === 'analytical'
                ? 'bg-[#FAF8F4] text-[#1A1816] shadow-xs'
                : 'text-[#524B43] hover:text-[#1A1816]'
            }`}
          >
            First Nations Position
          </button>
          <button
            type="button"
            onClick={() => setView('reference')}
            className={`px-3 py-1 text-xs font-medium rounded-[3px] cursor-pointer whitespace-nowrap ${
              view === 'reference'
                ? 'bg-[#FAF8F4] text-[#1A1816] shadow-xs'
                : 'text-[#524B43] hover:text-[#1A1816]'
            }`}
          >
            Reference Chart
          </button>
        </div>
      </div>

      {view === 'reference' ? (
        <div className="bg-white border border-[#E5DDD0] rounded p-3 flex flex-col items-center">
          <img
            src="/assets/aistudio/1aa_242631c1.webp"
            alt="Diagram of Canada's current Federal, Provincial, and Municipal government structure"
            referrerPolicy="no-referrer"
            className="w-full max-w-2xl h-auto object-contain rounded"
          />
          <p className="text-xs font-display italic text-[#6A6158] mt-2 text-center">
            Fig. — Conventional diagram of Canadian Federal, Provincial, and Municipal governance. Note that Indigenous Relations appears solely as a bullet under the federal Cabinet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 920 420"
            className="w-full min-w-[680px] h-auto block"
            role="img"
            aria-label="Diagram showing how First Nations are currently subordinated under the federal government and Indian Act"
          >
            {/* Sovereign / Crown */}
            <rect x="370" y="16" width="180" height="54" rx="4" fill="#F1ECE3" stroke="#1A1816" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="460" y="39" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1A1816" className="font-display">
              The Crown
            </text>
            <text x="460" y="56" textAnchor="middle" fontSize="10" fill="#524B43">
              Sovereign · Governor General
            </text>

            {/* Connecting vertical lines */}
            <line x1="460" y1="70" x2="460" y2="108" stroke="#1A1816" strokeWidth="1.3" />
            <line x1="170" y1="108" x2="750" y2="108" stroke="#1A1816" strokeWidth="1.3" />
            <line x1="170" y1="108" x2="170" y2="128" stroke="#1A1816" strokeWidth="1.3" />
            <line x1="460" y1="108" x2="460" y2="128" stroke="#1A1816" strokeWidth="1.3" />
            <line x1="750" y1="108" x2="750" y2="128" stroke="#1A1816" strokeWidth="1.3" />

            {/* Federal Branches */}
            <rect x="70" y="128" width="200" height="62" rx="3" fill="#FFFFFF" stroke="#1A1816" strokeWidth="1.2" />
            <text x="170" y="151" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1A1816">
              Executive (PM &amp; Cabinet)
            </text>
            <text x="170" y="168" textAnchor="middle" fontSize="10" fill="#524B43">
              CIRNAC &amp; ISC Ministries
            </text>

            <rect x="350" y="128" width="220" height="62" rx="3" fill="#FFFFFF" stroke="#1A1816" strokeWidth="1.2" />
            <text x="460" y="151" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1A1816">
              Federal Parliament
            </text>
            <text x="460" y="168" textAnchor="middle" fontSize="10" fill="#524B43">
              House of Commons · Appointed Senate
            </text>

            <rect x="650" y="128" width="200" height="62" rx="3" fill="#FFFFFF" stroke="#1A1816" strokeWidth="1.2" />
            <text x="750" y="151" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1A1816">
              Supreme Court
            </text>
            <text x="750" y="168" textAnchor="middle" fontSize="10" fill="#524B43">
              Interprets Sec. 35 &amp; Title
            </text>

            {/* Subordination arrow to Indian Act / First Nations */}
            <line x1="170" y1="190" x2="170" y2="238" stroke="#A61C1C" strokeWidth="1.6" strokeDasharray="4 2" />
            <polygon points="170,244 165,235 175,235" fill="#A61C1C" />
            <text x="180" y="218" fontSize="9.5" fill="#A61C1C" fontWeight="600">
              Sec. 91(24) · Indian Act
            </text>

            <rect x="50" y="246" width="240" height="66" rx="3" fill="#FDF2F2" stroke="#A61C1C" strokeWidth="1.5" />
            <text x="170" y="269" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#7F1515">
              First Nations Band Councils
            </text>
            <text x="170" y="286" textAnchor="middle" fontSize="9.5" fill="#7F1515">
              Administered as delegated authority
            </text>
            <text x="170" y="300" textAnchor="middle" fontSize="9" fill="#991B1B">
              (Hereditary &amp; treaty governments excluded)
            </text>

            {/* Horizontal divider to Provincial Tier */}
            <line x1="330" y1="220" x2="870" y2="220" stroke="#C9BFAF" strokeWidth="1" strokeDasharray="5 4" />
            <rect x="350" y="246" width="240" height="66" rx="3" fill="#F5F1E9" stroke="#524B43" strokeWidth="1.2" />
            <text x="470" y="269" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1A1816">
              Provincial Governments (10)
            </text>
            <text x="470" y="286" textAnchor="middle" fontSize="9.5" fill="#524B43">
              Crown land, resources, health, education
            </text>
            <text x="470" y="300" textAnchor="middle" fontSize="9" fill="#6A6158">
              + 3 Federal Territories
            </text>

            <rect x="650" y="246" width="200" height="66" rx="3" fill="#F5F1E9" stroke="#524B43" strokeWidth="1.2" />
            <text x="750" y="269" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1A1816">
              Provincial Courts
            </text>
            <text x="750" y="286" textAnchor="middle" fontSize="9.5" fill="#524B43">
              Common law &amp; Civil Code
            </text>

            {/* Municipalities & The People */}
            <line x1="470" y1="312" x2="470" y2="345" stroke="#524B43" strokeWidth="1.1" />
            <rect x="350" y="348" width="240" height="44" rx="3" fill="#FFFFFF" stroke="#8E867B" strokeWidth="1" />
            <text x="470" y="374" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1A1816">
              Municipalities &amp; The People
            </text>

            {/* Unrecognized lateral line showing broken direct link to Crown */}
            <path
              d="M50,278 C14,278 14,43 364,43"
              fill="none"
              stroke="#4B2E6B"
              strokeWidth="1.2"
              strokeDasharray="3 5"
              opacity="0.7"
            />
            <text x="26" y="160" fontSize="9" fill="#4B2E6B" transform="rotate(-90 26 160)" textAnchor="middle">
              Original Nation-to-Crown Treaty Link (Obscured)
            </text>
          </svg>
        </div>
      )}
    </div>
  );
}

export function ConfederalGovernanceDiagram({
  provinceConfigTitle,
}: {
  provinceConfigTitle: string;
}) {
  return (
    <div className="bg-[#FAF8F4] border border-[#4B2E6B]/35 rounded p-5 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 pb-4 border-b border-[#DCD3C4]">
        <div>
          <p className="text-xs font-medium text-[#4B2E6B]">
            Proposed Confederal Architecture · Active Map: {provinceConfigTitle}
          </p>
          <h3 className="font-display text-2xl font-semibold text-[#1A1816] mt-0.5">
            A Unified, Treaty-Based (Con)federal Canada
          </h3>
        </div>
        <p className="text-xs text-[#524B43] max-w-xs">
          Two parallel orders of sovereignty — First Countries and Treaty-Aligned Provinces — woven together under a living Constitutional Treaty.
        </p>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 980 490"
          className="w-full min-w-[720px] h-auto block"
          role="img"
          aria-label="Diagram of proposed confederal Canadian governance uniting First Countries, Provinces, the Crown, and Plural Courts"
        >
          {/* Top Unified Canopy */}
          <rect x="270" y="16" width="440" height="68" rx="4" fill="#321C4A" />
          <text x="490" y="42" textAnchor="middle" fontSize="15" fontWeight="600" fill="#FAF8F4" className="font-display">
            The Shared Crown &amp; Living Constitutional Treaty
          </text>
          <text x="490" y="62" textAnchor="middle" fontSize="10.5" fill="#E3D9F0">
            Two Row Wampum Covenant · Mutual Recognition · Non-Interference · Reciprocity
          </text>

          {/* Three Equal Pillar Connectors */}
          <line x1="490" y1="84" x2="490" y2="116" stroke="#321C4A" strokeWidth="1.8" />
          <line x1="175" y1="116" x2="805" y2="116" stroke="#321C4A" strokeWidth="1.8" />
          <line x1="175" y1="116" x2="175" y2="142" stroke="#4B2E6B" strokeWidth="1.8" />
          <line x1="490" y1="116" x2="490" y2="142" stroke="#244736" strokeWidth="1.8" />
          <line x1="805" y1="116" x2="805" y2="142" stroke="#A61C1C" strokeWidth="1.8" />

          {/* Left Pillar: First Countries Chamber */}
          <rect x="40" y="142" width="270" height="112" rx="4" fill="#EFEBF5" stroke="#4B2E6B" strokeWidth="1.6" />
          <text x="175" y="168" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#321C4A" className="font-display">
            Council of First Countries
          </text>
          <text x="175" y="186" textAnchor="middle" fontSize="10" fill="#4B2E6B" fontWeight="600">
            Co-Equal Upper Treaty Chamber
          </text>
          <text x="175" y="208" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            ~79 Indigenous Countries &amp; Confederacies
          </text>
          <text x="175" y="223" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Direct nation-to-nation representation
          </text>
          <text x="175" y="238" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Consent authority over land, water &amp; treaty
          </text>

          {/* Center Pillar: Confederal Joint Executive & Intergenerational Council */}
          <rect x="355" y="142" width="270" height="112" rx="4" fill="#E9F0EC" stroke="#244736" strokeWidth="1.6" />
          <text x="490" y="168" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#183326" className="font-display">
            Confederal Executive &amp; Stewardship
          </text>
          <text x="490" y="186" textAnchor="middle" fontSize="10" fill="#244736" fontWeight="600">
            Shared Foreign Policy · Currency · Climate
          </text>
          <text x="490" y="208" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Co-chaired Cabinet &amp; Treaty Commission
          </text>
          <text x="490" y="223" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Guided by the Matriation Index (MI = r / n)
          </text>
          <text x="490" y="238" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Shared revenue &amp; watershed restoration
          </text>

          {/* Right Pillar: House of Commons & Treaty-Aligned Provinces */}
          <rect x="670" y="142" width="270" height="112" rx="4" fill="#F9EFEF" stroke="#A61C1C" strokeWidth="1.6" />
          <text x="805" y="168" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#7F1515" className="font-display">
            Parliament of Provinces &amp; Commons
          </text>
          <text x="805" y="186" textAnchor="middle" fontSize="10" fill="#A61C1C" fontWeight="600">
            Civic Democratic Chamber
          </text>
          <text x="805" y="208" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Elected Members of Parliament (Commons)
          </text>
          <text x="805" y="223" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Provincial &amp; Territorial delegates
          </text>
          <text x="805" y="238" textAnchor="middle" fontSize="9.5" fill="#2F2B26">
            Municipal, civil &amp; regional governance
          </text>

          {/* Bidirectional treaty dialogue arrows between chambers */}
          <line x1="310" y1="198" x2="355" y2="198" stroke="#321C4A" strokeWidth="1.4" strokeDasharray="3 2" />
          <line x1="625" y1="198" x2="670" y2="198" stroke="#321C4A" strokeWidth="1.4" strokeDasharray="3 2" />

          {/* Lower Tier: Plural Judiciary + Standing Voices */}
          <line x1="175" y1="254" x2="175" y2="294" stroke="#4B2E6B" strokeWidth="1.4" />
          <line x1="490" y1="254" x2="490" y2="294" stroke="#244736" strokeWidth="1.4" />
          <line x1="805" y1="254" x2="805" y2="294" stroke="#A61C1C" strokeWidth="1.4" />

          <rect x="40" y="294" width="420" height="78" rx="4" fill="#FFFFFF" stroke="#524B43" strokeWidth="1.3" />
          <text x="250" y="320" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1A1816" className="font-display">
            Plural Constitutional Court &amp; Treaty Tribunal
          </text>
          <text x="250" y="340" textAnchor="middle" fontSize="9.8" fill="#524B43">
            Harmonizes Indigenous Legal Orders · Common Law · Québec Civil Code
          </text>
          <text x="250" y="356" textAnchor="middle" fontSize="9.2" fill="#6A6158">
            Equal jurists appointed by First Countries &amp; Canadian Provinces
          </text>

          <rect x="520" y="294" width="420" height="78" rx="4" fill="#FFFFFF" stroke="#244736" strokeWidth="1.3" />
          <text x="730" y="320" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#183326" className="font-display">
            Standing Assemblies of the Living World
          </text>
          <text x="730" y="340" textAnchor="middle" fontSize="9.8" fill="#524B43">
            Youth (7 Generations) · Women &amp; Matriarchs · Non-Human Guardians
          </text>
          <text x="730" y="356" textAnchor="middle" fontSize="9.2" fill="#6A6158">
            Formal standing for rivers, watersheds, forests, sea ice &amp; wildlife
          </text>

          {/* Foundation Bar: The Peoples & The Living Land */}
          <line x1="250" y1="372" x2="250" y2="412" stroke="#8E867B" strokeWidth="1.2" />
          <line x1="730" y1="372" x2="730" y2="412" stroke="#8E867B" strokeWidth="1.2" />

          <rect x="40" y="412" width="900" height="58" rx="4" fill="#F1ECE3" stroke="#1A1816" strokeWidth="1.5" />
          <text x="490" y="437" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1A1816" className="font-display">
            All Peoples, Communities &amp; More-Than-Human Nations
          </text>
          <text x="490" y="455" textAnchor="middle" fontSize="10" fill="#524B43">
            Inherent authority flows upward from reciprocal matriages with land, water, and kin
          </text>
        </svg>
      </div>
    </div>
  );
}
