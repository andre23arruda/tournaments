import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Check, Copy, Heart, Instagram, Link2, Play, Trophy, X,
} from 'lucide-react';
import AdBanner from '../Components/AdBanner';
import AnimatedCounter from '../Components/AnimatedCounter';
import Footer from '../Components/MainFooter';
import Header from '../Components/MainHeader';
import Carousel from '../Components/Carousel';
import WhatsButton from '../Components/WhatsButton';
import { GUIDES_ARTICLES } from '../Guides/articles';
import { useTheme } from '../ThemeContext';
import {
  EXAMPLES,
  FEATURES,
  INSTAGRAM_CARDS,
  MOBILE_BREAKPOINT,
  PRICING,
  VIDEO_ID_DEMO,
  VIDEO_ID_SHORTS,
} from './constants';
import { openWhats } from '../utils';

/* -------------------------------------------------------------------------- */
/*  Design tokens                                                             */
/* -------------------------------------------------------------------------- */

const getTokens = (darkMode) =>
  darkMode
    ? {
        page: 'bg-[#0C0C0C] text-[#F4F0E8]',
        surface: 'bg-[#141414]',
        sunken: 'bg-[#101010]',
        text: 'text-[#F4F0E8]',
        muted: 'text-[#9A948A]',
        line: 'border-white/10',
        divide: 'divide-white/10',
        chip: 'bg-white/[0.05]',
        invert: 'bg-[#F4F0E8] text-[#121212]',
        invertMuted: 'text-[#5E584F]',
        rowHover: 'rgba(255,255,255,0.03)',
      }
    : {
        page: 'bg-[#F4F0E8] text-[#121212]',
        surface: 'bg-[#FBF9F5]',
        sunken: 'bg-[#EDE7DC]',
        text: 'text-[#121212]',
        muted: 'text-[#6B655C]',
        line: 'border-black/10',
        divide: 'divide-black/10',
        chip: 'bg-black/[0.04]',
        invert: 'bg-[#121212] text-[#F4F0E8]',
        invertMuted: 'text-[#9A948A]',
        rowHover: 'rgba(0,0,0,0.03)',
      };

const BTN_PRIMARY =
  'btn-press inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-orange-600 hover:bg-orange-500 text-white uppercase tracking-[0.14em] text-sm font-medium cursor-pointer';

/* -------------------------------------------------------------------------- */
/*  Demo data                                                                 */
/* -------------------------------------------------------------------------- */

const LESSONS_BY_DAY = {
  qui: {
    label: 'Quinta',
    count: 18,
    items: [
      { time: '08:00', end: '09:00', title: 'Turma Iniciante', sport: 'Beach Tennis', students: 'Ana, Carla, Marcos, Lucas', court: 'Quadra 01', status: 'Confirmada' },
      { time: '18:00', end: '19:00', title: 'Técnica & Funcional', sport: 'Futevôlei', students: 'Pedro, Gabriel, Mateus', court: 'Quadra 02', status: 'Confirmada' },
      { time: '19:00', end: '20:00', title: 'Intermediário Misto', sport: 'Beach Tennis', students: 'Juliana, Rafael, Bruna, Diego', court: 'Quadra 01', status: 'Confirmada' },
    ],
  },
  sex: {
    label: 'Sexta',
    count: 22,
    items: [
      { time: '07:00', end: '08:00', title: 'Treino Avançado B/A', sport: 'Beach Tennis', students: 'Rodrigo, Felipe, Tiago, André', court: 'Quadra 01', status: 'Confirmada' },
      { time: '17:30', end: '18:30', title: 'Escolinha Kids', sport: 'Beach Tennis', students: 'Sofia, Davi, Helena, Miguel', court: 'Quadra 02', status: 'Confirmada' },
      { time: '19:30', end: '21:00', title: 'Preparação Torneio', sport: 'Futevôlei', students: 'Camila & Fernanda, Vitor & Caio', court: 'Quadra 01', status: 'Confirmada' },
    ],
  },
  sab: {
    label: 'Sábado',
    count: 14,
    items: [
      { time: '08:30', end: '09:30', title: 'Clínica de Saque', sport: 'Beach Tennis', students: 'Turma especial • 6 atletas', court: 'Quadra 01', status: 'Lotada' },
      { time: '09:30', end: '10:30', title: 'Aula Experimental', sport: 'Futevôlei', students: 'Mariana, Letícia, Gustavo', court: 'Quadra 02', status: 'Confirmada' },
      { time: '10:30', end: '11:30', title: 'Jogo-treino', sport: 'Beach Tennis', students: 'Daniel, Larissa, Bruno, Paula', court: 'Quadra 01', status: 'Confirmada' },
    ],
  },
};

const COURTS = {
  q1: {
    label: 'Quadra 01',
    detail: 'Coberta • Iluminação LED',
    slots: [
      { time: '17:00', price: 80, free: true },
      { time: '18:00', price: 90, free: false },
      { time: '19:00', price: 90, free: false },
      { time: '20:00', price: 90, free: true },
      { time: '21:00', price: 90, free: true },
      { time: '22:00', price: 80, free: true },
    ],
  },
  q2: {
    label: 'Quadra 02',
    detail: 'Externa • Areia oficial',
    slots: [
      { time: '17:00', price: 70, free: true },
      { time: '18:00', price: 80, free: true },
      { time: '19:00', price: 80, free: false },
      { time: '20:00', price: 80, free: false },
      { time: '21:00', price: 80, free: true },
      { time: '22:00', price: 70, free: true },
    ],
  },
};

const getModality = (link = '') => {
  if (link.includes('/futevolei/')) return 'Futevôlei • Dupla eliminação';
  if (link.includes('/rei-rainha/')) return 'Rei / Rainha da quadra';
  return 'Grupos & mata-mata';
};

/* -------------------------------------------------------------------------- */
/*  Primitives                                                                */
/* -------------------------------------------------------------------------- */

const SectionHeader = ({ index, label, title, intro, aside, tk }) => (
  <div className={`grid lg:grid-cols-12 gap-6 lg:gap-8 pb-10 mb-12 border-b ${tk.line}`}>
    <div className="lg:col-span-3 flex items-center lg:items-start gap-3 text-xs uppercase tracking-[0.24em]">
      <span className="text-orange-600 tabular-nums">{index}</span>
      <span className={`h-px w-8 ${tk.line} border-t`} aria-hidden />
      <span className={tk.muted}>{label}</span>
    </div>
    <div className="lg:col-span-9 flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div className="min-w-0">
        <h2 className="uppercase font-semibold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-[-0.01em]">
          {title}
        </h2>
        {intro && (
          <p className={`mt-5 max-w-xl text-lg font-light leading-relaxed tracking-[0.01em] ${tk.muted}`}>
            {intro}
          </p>
        )}
      </div>
      {aside}
    </div>
  </div>
);

const Segmented = ({ options, value, onChange, tk, darkMode, ariaLabel }) => {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative grid p-1 rounded-full border ${tk.line} ${tk.chip}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden
        className={`seg-indicator absolute top-1 bottom-1 left-1 rounded-full ${
          darkMode ? 'bg-[#F4F0E8]' : 'bg-[#121212]'
        }`}
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`btn-press relative z-10 h-9 px-3 rounded-full text-xs uppercase tracking-[0.16em] whitespace-nowrap cursor-pointer ${
              active ? (darkMode ? 'text-[#121212]' : 'text-[#F4F0E8]') : tk.muted
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
};

const DashList = ({ items, tk }) => (
  <ul className={`border-t ${tk.line}`}>
    {items.map((item) => (
      <li
        key={item}
        className={`flex gap-4 py-3.5 border-b ${tk.line} text-base font-light tracking-[0.01em]`}
      >
        <span className="text-orange-600 select-none" aria-hidden>
          —
        </span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

/* -------------------------------------------------------------------------- */
/*  Hero bracket — the page's one signature moment                            */
/* -------------------------------------------------------------------------- */

const BracketMatch = ({ label, teams, winner, delay, tk }) => (
  <div className={`rounded-lg border ${tk.line} ${tk.surface} overflow-hidden`}>
    <div className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] border-b ${tk.line} ${tk.muted}`}>
      {label}
    </div>
    {teams.map((team, i) => {
      const won = winner === i;
      return (
        <div
          key={team.name}
          className={`relative flex items-center justify-between gap-3 px-3 py-2 ${
            i === 0 ? `border-b ${tk.line}` : ''
          }`}
        >
          {won && (
            <span
              aria-hidden
              className="win-fill absolute inset-0 bg-orange-600/15"
              style={{ '--d': `${delay}ms` }}
            />
          )}
          <span className={`relative text-sm truncate ${won ? 'font-medium' : `font-light ${tk.muted}`}`}>
            {team.name}
          </span>
          <span
            className={`relative text-lg font-semibold tabular-nums ${won ? 'text-orange-600' : tk.muted}`}
          >
            {team.score}
          </span>
        </div>
      );
    })}
  </div>
);

const HeroBracket = ({ tk }) => (
  <div className="rise relative" style={{ '--d': '200ms', '--y': '8px' }}>
    <div className="grid grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] items-center">
      {/* Semifinals */}
      <div className="grid grid-rows-2 gap-6">
        <BracketMatch
          label="Semifinal 1"
          tk={tk}
          winner={0}
          delay={900}
          teams={[
            { name: 'Lucas / Rafael', score: 6 },
            { name: 'Bruno / Diego', score: 3 },
          ]}
        />
        <BracketMatch
          label="Semifinal 2"
          tk={tk}
          winner={1}
          delay={1040}
          teams={[
            { name: 'Pedro / Mateus', score: 4 },
            { name: 'Caio / Vitor', score: 6 },
          ]}
        />
      </div>

      {/* Connectors */}
      <div className="relative grid grid-rows-2 gap-6 h-full" aria-hidden>
        <div className="relative">
          <span
            className={`draw-x absolute left-0 right-1/2 top-1/2 -bottom-3 border-t border-r ${tk.line}`}
            style={{ '--d': '1180ms' }}
          />
        </div>
        <div className="relative">
          <span
            className={`draw-x absolute left-0 right-1/2 -top-3 bottom-1/2 border-b border-r ${tk.line}`}
            style={{ '--d': '1180ms' }}
          />
        </div>
        <span
          className={`draw-x absolute left-1/2 right-0 top-1/2 border-t ${tk.line}`}
          style={{ '--d': '1380ms' }}
        />
      </div>

      {/* Final + champion */}
      <div className="space-y-3">
        <BracketMatch
          label="Final"
          tk={tk}
          winner={0}
          delay={1500}
          teams={[
            { name: 'Lucas / Rafael', score: 6 },
            { name: 'Caio / Vitor', score: 5 },
          ]}
        />
        <div
          className="rise flex items-center gap-3 rounded-lg bg-orange-600 text-white px-3 py-2.5"
          style={{ '--d': '1800ms', '--y': '6px' }}
        >
          <Trophy className="h-4 w-4 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.22em] opacity-80">Campeões</div>
            <div className="text-sm font-medium truncate">Lucas / Rafael</div>
          </div>
        </div>
      </div>
    </div>

    <p className={`mt-5 text-xs font-light tracking-[0.02em] ${tk.muted}`}>
      Placar lançado → classificação, chave e campeão atualizados para todos, na hora.
    </p>
  </div>
);

/* -------------------------------------------------------------------------- */
/*  Cards                                                                     */
/* -------------------------------------------------------------------------- */

const ExampleCard = memo(({ example, tk }) => (
  <Link
    to={example.link}
    className={`group card-hover h-full flex flex-col rounded-xl border ${tk.line} ${tk.surface} p-6`}
  >
    <div className={`flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.2em] ${tk.muted}`}>
      <span className="truncate">{getModality(example.link)}</span>
      <span className="tabular-nums shrink-0">{example.subtitle}</span>
    </div>

    <h3 className="mt-5 mb-8 uppercase font-medium text-2xl leading-[1.05] line-clamp-3">
      {example.title}
    </h3>

    <div className={`mt-auto grid grid-cols-2 border-t ${tk.line} pt-4`}>
      <div>
        <div className={`text-[10px] uppercase tracking-[0.22em] ${tk.muted}`}>Inscritos</div>
        <div className="text-lg font-medium tabular-nums">{example.participants}</div>
      </div>
      <div className={`border-l ${tk.line} pl-4`}>
        <div className={`text-[10px] uppercase tracking-[0.22em] ${tk.muted}`}>Partidas</div>
        <div className="text-lg font-medium tabular-nums">{example.games}</div>
      </div>
    </div>

    <div className="flex items-center justify-between mt-5 text-xs uppercase tracking-[0.16em]">
      <span className={`inline-flex items-center gap-2 ${tk.muted}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
        {example.status}
      </span>
      <span className="inline-flex items-center gap-1 text-orange-600">
        Ver placar
        <ArrowUpRight className="arrow-nudge h-3.5 w-3.5" />
      </span>
    </div>
  </Link>
));
ExampleCard.displayName = 'ExampleCard';

const PricingColumn = memo(({ plan, index, tk }) => {
  const navigate = useNavigate();
  const featured = plan.highlight;

  return (
    <div className={`relative flex flex-col p-8 lg:p-10 ${featured ? tk.invert : ''}`}>
      <div className="flex items-center justify-between mb-8">
        <span className={`text-xs uppercase tracking-[0.24em] tabular-nums ${featured ? 'text-orange-500' : 'text-orange-600'}`}>
          0{index + 1}
        </span>
        {featured && (
          <span className="text-[10px] uppercase tracking-[0.22em] px-2.5 py-1 rounded-full bg-orange-600 text-white">
            Mais escolhido
          </span>
        )}
      </div>

      <h3 className="uppercase font-medium text-2xl leading-tight">{plan.name}</h3>
      <p className={`mt-1 text-sm font-light ${featured ? tk.invertMuted : tk.muted}`}>{plan.sub}</p>

      <div className="mt-8 mb-8">
        <div className="text-5xl lg:text-6xl font-semibold tabular-nums tracking-[-0.02em]">{plan.price}</div>
        <div className={`mt-1 text-xs uppercase tracking-[0.2em] ${featured ? tk.invertMuted : tk.muted}`}>
          {plan.per}
        </div>
      </div>

      <ul className="space-y-3 mb-10 flex-1">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm font-light tracking-[0.01em]">
            <span className="text-orange-600 select-none" aria-hidden>—</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => navigate(`/contratar?plano=${index}`)}
        className={
          featured
            ? `${BTN_PRIMARY} w-full`
            : `btn-press w-full inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full border ${tk.line} uppercase tracking-[0.14em] text-sm cursor-pointer hover:border-orange-600`
        }
      >
        {plan.buttonText}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
});
PricingColumn.displayName = 'PricingColumn';

const InstagramCard = memo(({ card, tk }) => (
  <a
    href={card.post}
    target="_blank"
    rel="noopener noreferrer"
    className={`group card-hover h-full flex flex-col rounded-xl border ${tk.line} ${tk.surface} overflow-hidden`}
  >
    <div className="relative aspect-square overflow-hidden bg-black/5">
      <img src={card.url} alt="Post do Instagram do Pódio Digital" className="h-full w-full object-cover" loading="lazy" />
    </div>
    <div className="flex-1 flex flex-col p-5">
      <div className={`flex items-center justify-between text-[11px] uppercase tracking-[0.2em] mb-3 ${tk.muted}`}>
        <span>@podiodigital.oficial</span>
        <ArrowUpRight className="arrow-nudge h-3.5 w-3.5" />
      </div>
      <p className="text-sm font-light leading-relaxed whitespace-pre-line line-clamp-5 tracking-[0.01em]">
        {card.text.trim()}
      </p>
      <div className={`mt-auto pt-4 flex items-center gap-1.5 text-xs font-light ${tk.muted}`}>
        <Heart className="h-3.5 w-3.5 text-orange-600 fill-orange-600" />
        <span className="truncate">{card.likes}</span>
      </div>
    </div>
  </a>
));
InstagramCard.displayName = 'InstagramCard';

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function LandingPage() {
  const { darkMode } = useTheme();
  const tk = useMemo(() => getTokens(darkMode), [darkMode]);

  const [showVideoModal, setShowVideoModal] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  const [day, setDay] = useState('qui');
  const [court, setCourt] = useState('q1');
  const [slot, setSlot] = useState('20:00');
  const [copied, setCopied] = useState(false);

  const handleWatchDemo = useCallback(() => {
    if (isMobileDevice) {
      window.open(`https://www.youtube.com/shorts/${VIDEO_ID_SHORTS}`, '_blank');
    } else {
      setShowVideoModal(true);
    }
  }, [isMobileDevice]);

  const closeVideoModal = useCallback(() => setShowVideoModal(false), []);

  const handleCopy = useCallback(() => {
    navigator?.clipboard?.writeText('https://podiodigital.app.br/arena/sua-arena').catch(() => {});
    setCopied(true);
  }, []);

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  const handleCourtChange = useCallback((value) => {
    setCourt(value);
    const firstFree = COURTS[value].slots.find((s) => s.free);
    setSlot(firstFree ? firstFree.time : null);
  }, []);

  useEffect(() => {
    const checkMobile = () => setIsMobileDevice(window.innerWidth < MOBILE_BREAKPOINT);
    document.title = 'Pódio Digital | Torneios de um jeito fácil e totalmente digital!';
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    document.body.style.overflow = showVideoModal ? 'hidden' : 'unset';
    const onKey = (e) => {
      if (e.key === 'Escape') setShowVideoModal(false);
    };
    if (showVideoModal) window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', onKey);
    };
  }, [showVideoModal]);

  const lessons = LESSONS_BY_DAY[day];
  const currentCourt = COURTS[court];
  const selectedSlot = currentCourt.slots.find((s) => s.time === slot && s.free);

  return (
    <div className={`min-h-screen ${tk.page}`} style={{ '--row-hover-bg': tk.rowHover }}>
      <Header />

      {/* ------------------------------------------------------------------ */}
      {/* Hero                                                               */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden pt-32 md:pt-40 pb-16 md:pb-24">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-14 lg:gap-10 items-end">
            <div className="lg:col-span-7">
              <div className={`fade-in flex items-center gap-3 mb-8 text-xs uppercase tracking-[0.26em] ${tk.muted}`}>
                <span className="text-orange-600">Pódio Digital</span>
                <span className={`h-px w-8 border-t ${tk.line}`} aria-hidden />
                <span>Torneios • Aulas • Quadras</span>
              </div>

              <h1 className="uppercase font-semibold leading-[0.9] tracking-[-0.015em] text-[3.4rem] sm:text-7xl lg:text-[6.5rem]">
                <span className="rise block" style={{ '--d': '0ms', '--y': '16px' }}>Organize</span>
                <span className="rise block" style={{ '--d': '80ms', '--y': '16px' }}>o torneio.</span>
                <span className="rise block text-orange-600" style={{ '--d': '150ms', '--y': '16px' }}>
                  O Pódio Digital faz o resto.
                </span>
              </h1>

              <p
                className={`rise mt-8 max-w-xl text-lg sm:text-xl font-light leading-relaxed tracking-[0.01em] ${tk.muted}`}
                style={{ '--d': '230ms', '--y': '10px' }}
              >
                Chaves, Rei da Quadra, dupla eliminação, agenda de aulas e reserva de quadras. Tudo calculado e
                publicado em tempo real para atletas e torcida.
              </p>

              <div
                className="rise mt-10 flex flex-col sm:flex-row gap-3"
                style={{ '--d': '290ms', '--y': '8px' }}
              >
                <button onClick={openWhats} className={BTN_PRIMARY}>
                  Começar agora
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={handleWatchDemo}
                  className={`btn-press inline-flex items-center justify-center gap-3 h-12 px-6 rounded-full border ${tk.line} uppercase tracking-[0.14em] text-sm cursor-pointer hover:border-orange-600`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Ver demonstração
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroBracket tk={tk} />
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className={`border-y ${tk.line}`}>
        <div className={`max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-x ${tk.divide}`}>
          {[
            { value: 300, suffix: '+', label: 'Torneios criados' },
            { value: 1000, suffix: '+', label: 'Atletas' },
            { value: 4000, suffix: '+', label: 'Jogos computados' },
            { value: null, text: '100%', label: 'Online, sem app' },
          ].map((stat, i) => (
            <div key={stat.label} className={`px-4 sm:px-6 py-8 ${i >= 2 ? `border-t lg:border-t-0 ${tk.line}` : ''}`}>
              <div className="text-4xl sm:text-5xl font-semibold tabular-nums tracking-[-0.02em]">
                {stat.value ? <AnimatedCounter target={stat.value} suffix={stat.suffix} /> : stat.text}
              </div>
              <div className={`mt-1 text-xs uppercase tracking-[0.22em] ${tk.muted}`}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 01 — Funcionalidades                                               */}
      {/* ------------------------------------------------------------------ */}
      <section id="funcionalidades" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tk={tk}
            index="01"
            label="Funcionalidades"
            title={<>Monte o seu torneio<br className="hidden sm:block" />em alguns segundos</>}
            intro="Do chaveamento ao pódio: o sistema cuida dos placares e contas para você não ter dor de cabeça."
          />

          <div className={`border-t ${tk.line}`}>
            {FEATURES.map((feature, i) => (
              <div
                key={feature.title}
                className={`row-hover grid grid-cols-12 gap-4 items-baseline py-7 px-2 border-b ${tk.line}`}
              >
                <span className={`row-index col-span-2 md:col-span-1 text-sm tabular-nums ${tk.muted}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="col-span-10 md:col-span-5 lg:col-span-4 uppercase font-medium text-2xl md:text-3xl leading-tight">
                  {feature.title}
                </h3>
                <p className={`col-span-12 md:col-span-6 lg:col-span-6 md:col-start-auto col-start-3 text-base font-light leading-relaxed tracking-[0.01em] ${tk.muted}`}>
                  {feature.description}
                </p>
                <feature.icon className="hidden lg:block col-span-1 justify-self-end h-5 w-5 text-orange-600" />
              </div>
            ))}
          </div>
        </div>

        <AdBanner slot="4419106208" format="horizontal" className="max-w-7xl mx-auto mt-16 px-4" />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 02 — Aulas                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section id="aulas" className={`py-24 md:py-32 border-t ${tk.line} ${tk.sunken}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tk={tk}
            index="02"
            label="Para professores"
            title={<>Agenda de aulas<br className="hidden sm:block" /> e alunos</>}
          />

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 min-w-0">
              <p className={`text-lg font-light leading-relaxed tracking-[0.01em] mb-10 ${tk.muted}`}>
                Esqueça o caderno e as planilhas. Cadastre alunos, organize turmas por nível e veja a semana inteira da
                arena de relance, direto do celular na quadra.
              </p>
              <DashList
                tk={tk}
                items={[
                  'Cadastro de alunos com histórico e contato rápido',
                  'Visão diária e semanal de todas as aulas',
                  'Turmas, horários fixos e aulas avulsas',
                  'Horários de aula bloqueiam a reserva automaticamente',
                ]}
              />
              <button onClick={openWhats} className={`${BTN_PRIMARY} mt-10 w-full sm:w-auto`}>
                Quero organizar minhas aulas
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Demo: agenda */}
            <div className={`lg:col-span-7 min-w-0 rounded-2xl border ${tk.line} ${tk.surface} p-5 sm:p-7`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <div className={`text-[11px] uppercase tracking-[0.22em] ${tk.muted}`}>Agenda da arena</div>
                  <div className="text-xl font-medium uppercase">
                    <span className="tabular-nums">{lessons.count}</span> alunos esta {lessons.label.toLowerCase() === 'sábado' ? 'semana' : 'semana'}
                  </div>
                </div>
                <Segmented
                  tk={tk}
                  darkMode={darkMode}
                  ariaLabel="Dia da agenda"
                  value={day}
                  onChange={setDay}
                  options={Object.entries(LESSONS_BY_DAY).map(([value, d]) => ({ value, label: d.label }))}
                />
              </div>

              <div key={day} className={`swap border-t ${tk.line}`}>
                {lessons.items.map((lesson) => (
                  <div
                    key={lesson.time}
                    className={`grid grid-cols-[64px_minmax(0,1fr)_auto] sm:grid-cols-[84px_minmax(0,1fr)_auto] gap-4 items-center py-4 border-b ${tk.line}`}
                  >
                    <div className="tabular-nums">
                      <div className="text-xl font-semibold leading-none">{lesson.time}</div>
                      <div className={`text-xs font-light mt-1 ${tk.muted}`}>até {lesson.end}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="uppercase font-medium truncate">{lesson.title}</div>
                      <div className={`text-sm font-light truncate ${tk.muted}`}>
                        {lesson.sport} • {lesson.court} • {lesson.students}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full ${
                        lesson.status === 'Lotada' ? 'bg-orange-600 text-white' : `${tk.chip} ${tk.muted}`
                      }`}
                    >
                      {lesson.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 03 — Quadras                                                       */}
      {/* ------------------------------------------------------------------ */}
      <section id="quadras" className={`py-24 md:py-32 border-t ${tk.line}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tk={tk}
            index="03"
            label="Reserva online 24h"
            title={<>Um link.<br className="hidden sm:block" /> Quadra reservada.</>}
          />

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Demo: reserva */}
            <div className={`order-2 lg:order-1 lg:col-span-7 min-w-0 rounded-2xl border ${tk.line} ${tk.surface} p-5 sm:p-7`}>
              <div className={`flex items-center gap-3 rounded-full border ${tk.line} pl-4 pr-1.5 py-1.5 mb-7`}>
                <Link2 className="h-4 w-4 text-orange-600 shrink-0" />
                <span className={`flex-1 min-w-0 truncate text-sm font-light ${tk.muted}`}>
                  podiodigital.app.br/arena/sua-arena
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`btn-press shrink-0 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[11px] uppercase tracking-[0.16em] cursor-pointer ${tk.invert}`}
                  aria-live="polite"
                >
                  <span key={copied ? 'ok' : 'copy'} className="swap inline-flex items-center gap-1.5">
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <div className={`text-[11px] uppercase tracking-[0.22em] ${tk.muted}`}>Hoje • {currentCourt.detail}</div>
                  <div className="text-xl font-medium uppercase">Escolha o horário</div>
                </div>
                <Segmented
                  tk={tk}
                  darkMode={darkMode}
                  ariaLabel="Quadra"
                  value={court}
                  onChange={handleCourtChange}
                  options={Object.entries(COURTS).map(([value, c]) => ({ value, label: c.label }))}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {currentCourt.slots.map((s) => {
                  const selected = s.free && s.time === slot;
                  return (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.free}
                      onClick={() => setSlot(s.time)}
                      aria-pressed={selected}
                      className={`btn-press rounded-lg border py-3 text-center tabular-nums ${
                        !s.free
                          ? `${tk.line} opacity-40 line-through cursor-not-allowed`
                          : selected
                            ? 'border-orange-600 bg-orange-600 text-white cursor-pointer'
                            : `${tk.line} hover:border-orange-600 cursor-pointer`
                      }`}
                    >
                      <div className="text-lg font-semibold leading-none">{s.time}</div>
                      <div className={`text-[11px] font-light mt-1 ${selected ? 'text-white/80' : tk.muted}`}>
                        {s.free ? `R$ ${s.price}` : 'Reservado'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className={`mt-6 pt-5 border-t ${tk.line} flex items-center justify-between gap-4`}>
                <div className="min-w-0 tabular-nums">
                  <div className={`text-[11px] uppercase tracking-[0.22em] ${tk.muted}`}>Sua reserva</div>
                  <div className="text-lg font-medium uppercase truncate">
                    {selectedSlot
                      ? `${currentCourt.label} • ${selectedSlot.time} • R$ ${selectedSlot.price}`
                      : 'Selecione um horário'}
                  </div>
                </div>
                <span
                  className={`shrink-0 h-10 px-5 inline-flex items-center rounded-full text-xs uppercase tracking-[0.16em] ${
                    selectedSlot ? 'bg-orange-600 text-white' : `${tk.chip} ${tk.muted}`
                  }`}
                >
                  Reservar
                </span>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5 min-w-0">
              <p className={`text-lg font-light leading-relaxed tracking-[0.01em] mb-10 ${tk.muted}`}>
                Coloque o link da sua arena na bio do seu Instagram e WhatsApp. 
                As pessoas podem ver horários livres e reservam de forma simples a qualquer hora.
              </p>
              <DashList
                tk={tk}
                items={[
                  'Link exclusivo da sua arena',
                  'Disponibilidade das quadras em tempo real',
                  'Menos conflitos de agendamento',
                  'Mais controle e organização',
                ]}
              />
              <button onClick={openWhats} className={`${BTN_PRIMARY} mt-10 w-full sm:w-auto`}>
                Ativar reservas na minha arena
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 04 — Torneios reais                                                */}
      {/* ------------------------------------------------------------------ */}
      <section id="exemplos" className={`py-24 md:py-32 border-t ${tk.line} ${tk.sunken}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tk={tk}
            index="04"
            label="Na prática"
            title="Torneios reais"
            intro="Abra qualquer evento e navegue pelos grupos, chaves e classificações exatamente como os atletas viram."
          />
          <Carousel
            items={EXAMPLES}
            renderItem={(example) => <ExampleCard example={example} tk={tk} />}
            responsive={{ mobile: 1, tablet: 2, desktop: 3 }}
            darkMode={darkMode}
          />
        </div>

        <AdBanner slot="3004775462" format="horizontal" className="max-w-7xl mx-auto mt-16 px-4" />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 05 — Planos                                                        */}
      {/* ------------------------------------------------------------------ */}
      <section id="planos" className={`py-24 md:py-32 border-t ${tk.line}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tk={tk}
            index="05"
            label="Planos"
            title="Preço de placar aberto"
            intro="Pague por evento, sem compromisso, ou libere tudo para a sua arena com a mensalidade."
          />

          <div
            className={`grid md:grid-cols-3 rounded-2xl border ${tk.line} overflow-hidden divide-y md:divide-y-0 md:divide-x ${tk.divide} ${tk.surface}`}
          >
            {PRICING.map((plan, index) => (
              <PricingColumn key={plan.name} plan={plan} index={index} tk={tk} />
            ))}
          </div>
        </div>

        <AdBanner slot="1245630370" format="horizontal" className="max-w-7xl mx-auto mt-16 px-4" />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 06 — Comunidade                                                    */}
      {/* ------------------------------------------------------------------ */}
      <section id="social" className={`py-24 md:py-32 border-t ${tk.line} ${tk.sunken}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tk={tk}
            index="06"
            label="Comunidade"
            title="Direto das quadras"
            aside={
              <a
                href="https://www.instagram.com/podiodigital.oficial"
                target="_blank"
                rel="noopener noreferrer"
                className={`btn-press group self-start md:self-auto inline-flex items-center gap-2.5 h-11 px-5 rounded-full border ${tk.line} uppercase tracking-[0.14em] text-xs hover:border-orange-600`}
              >
                <Instagram className="h-4 w-4 text-orange-600" />
                Seguir no Instagram
                <ArrowUpRight className="arrow-nudge h-3.5 w-3.5" />
              </a>
            }
          />
          <Carousel
            items={INSTAGRAM_CARDS}
            renderItem={(card) => <InstagramCard card={card} tk={tk} />}
            responsive={{ mobile: 1, tablet: 2, desktop: 3 }}
            darkMode={darkMode}
          />
        </div>

        <AdBanner slot="1467177569" format="horizontal" className="max-w-7xl mx-auto mt-16 px-4" />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 07 — Guias                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section id="guias" className={`py-24 md:py-32 border-t ${tk.line}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tk={tk}
            index="07"
            label="Guias"
            title="Manual do organizador"
            aside={
              <Link
                to="/guias"
                className="group self-start md:self-auto inline-flex items-center gap-2 uppercase tracking-[0.16em] text-xs text-orange-600"
              >
                Todos os {GUIDES_ARTICLES.length} guias
                <ArrowUpRight className="arrow-nudge h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className={`border-t ${tk.line}`}>
            {GUIDES_ARTICLES.slice(0, 5).map((article, i) => (
              <Link
                key={article.slug}
                to={`/guias/${article.slug}`}
                className={`group row-hover grid grid-cols-12 gap-4 items-baseline py-6 px-2 border-b ${tk.line}`}
              >
                <span className={`row-index col-span-2 md:col-span-1 text-sm tabular-nums ${tk.muted}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className={`hidden md:block md:col-span-3 text-xs uppercase tracking-[0.2em] ${tk.muted}`}>
                  {article.category}
                </span>
                <h3 className="col-span-10 md:col-span-6 uppercase font-medium text-lg md:text-xl leading-snug">
                  {article.title}
                </h3>
                <span className={`hidden md:flex md:col-span-2 items-center justify-end gap-2 text-xs font-light ${tk.muted}`}>
                  {article.readTime}
                  <ArrowUpRight className="arrow-nudge h-3.5 w-3.5 text-orange-600" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* CTA                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-4 sm:px-6 pb-24">
        <div className={`max-w-7xl mx-auto rounded-3xl ${tk.invert} px-6 py-16 sm:px-12 md:py-24`}>
          <div className="grid lg:grid-cols-12 gap-10 items-end">
            <h2 className="lg:col-span-8 uppercase font-semibold text-5xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-[-0.015em]">
              Seu próximo torneio
              <span className="block text-orange-600">começa aqui.</span>
            </h2>
            <div className="lg:col-span-4">
              <p className={`text-lg font-light leading-relaxed tracking-[0.01em] mb-8 ${tk.invertMuted}`}>
                Fale com a gente e tenha seu primeiro evento ou sua arena no ar ainda hoje.
              </p>
              <button onClick={openWhats} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
                Falar no WhatsApp
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <WhatsButton />
      <Footer darkMode={darkMode} />

      {/* Video modal */}
      {showVideoModal && !isMobileDevice && (
        <div
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={closeVideoModal}
          role="dialog"
          aria-modal="true"
          aria-label="Demonstração do Pódio Digital"
        >
          <button
            onClick={closeVideoModal}
            className="btn-press absolute top-5 right-5 h-11 w-11 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="modal-panel relative w-full max-w-5xl aspect-video overflow-hidden rounded-2xl bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${VIDEO_ID_DEMO}?autoplay=1&controls=1&rel=0&modestbranding=1`}
              title="Demonstração Pódio Digital"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
