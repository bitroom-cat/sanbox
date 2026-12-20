'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  INTEGRATIONS_CONTENT,
  IntegrationConnector,
} from '@/content/integrations';
import { Sparkles, Layers, Terminal } from 'lucide-react';

// Configuration tunables for the 3-ring solar system layout
export const ORBIT_TUNABLES = {
  inner: {
    radiusDesktop: 115,
    radiusMobile: 85,
    speedSeconds: 38,
    direction: 'normal' as const, // clockwise
    count: 3,
  },
  middle: {
    radiusDesktop: 188,
    radiusMobile: 138,
    speedSeconds: 52,
    direction: 'reverse' as const, // counter-clockwise
    count: 5,
  },
  outer: {
    radiusDesktop: 258,
    radiusMobile: 185,
    speedSeconds: 74,
    direction: 'normal' as const, // clockwise
    count: 3,
  },
  centerBadgeSize: {
    desktop: 72,
    mobile: 54,
  },
  planetCardSize: {
    desktop: 52,
    mobile: 42,
  },
};

// ==========================================
// OFFICIAL BRAND SVG ASSETS
// ==========================================

function GitHubIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>GitHub</title>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function SentryIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>Sentry</title>
      <path d="M13.91 2.505c-.873-1.448-2.972-1.448-3.844 0L6.904 7.92a15.478 15.478 0 0 1 8.53 12.811h-2.221A13.301 13.301 0 0 0 5.784 9.814l-2.926 5.06a7.65 7.65 0 0 1 4.435 5.848H2.194a.365.365 0 0 1-.298-.534l1.413-2.402a5.16 5.16 0 0 0-1.614-.913L.296 19.275a2.182 2.182 0 0 0 .812 2.999 2.24 2.24 0 0 0 1.086.288h6.983a9.322 9.322 0 0 0-3.845-8.318l1.11-1.922a11.47 11.47 0 0 1 4.95 10.24h5.915a17.242 17.242 0 0 0-7.885-15.28l2.244-3.845a.37.37 0 0 1 .504-.13c.255.14 9.75 16.708 9.928 16.9a.365.365 0 0 1-.327.543h-2.287c.029.612.029 1.223 0 1.831h2.297a2.206 2.206 0 0 0 1.922-3.31z" />
    </svg>
  );
}

function SlackIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>Slack</title>
      <path
        d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z"
        fill="#E01E5A"
      />
      <path
        d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z"
        fill="#36C5F0"
      />
      <path
        d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312z"
        fill="#2EB67D"
      />
      <path
        d="M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"
        fill="#ECB22E"
      />
    </svg>
  );
}

function GitLabIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>GitLab</title>
      <path
        fill="#FC6D26"
        d="m23.6 9.59-.03-.08L20.3.98a.85.85 0 0 0-.34-.4.87.87 0 0 0-1 .05.87.87 0 0 0-.29.44l-2.2 6.75H7.53L5.33 1.07a.86.86 0 0 0-.29-.44.87.87 0 0 0-1-.05.86.86 0 0 0-.34.4L.43 9.5l-.03.09a6.07 6.07 0 0 0 2.01 7.01l.01.01.03.02 4.98 3.73 2.46 1.86 1.5 1.13a1.01 1.01 0 0 0 1.22 0l1.5-1.13 2.46-1.86 5.01-3.75.01-.01a6.07 6.07 0 0 0 2.01-7z"
      />
    </svg>
  );
}

function BitbucketIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>Bitbucket</title>
      <path
        d="M.778 1.213a.768.768 0 0 0-.768.892l3.263 19.81c.084.5.515.868 1.022.873H19.95a.772.772 0 0 0 .77-.646l3.27-20.03a.768.768 0 0 0-.768-.891zM14.52 15.53H9.522L8.17 8.466h7.561z"
        fill="#0052CC"
      />
    </svg>
  );
}

function DatadogIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>Datadog</title>
      <path
        fill="#632CA6"
        d="M19.57 17.04l-1.997-1.316-1.665 2.782-1.937-.567-1.706 2.604.087.82 9.274-1.71-.538-5.794zm-8.649-2.498l1.488-.204c.241.108.409.15.697.223.45.117.97.23 1.741-.16.18-.088.553-.43.704-.625l6.096-1.106.622 7.527-10.444 1.882zm11.325-2.712l-.602.115L20.488 0 .789 2.285l2.427 19.693 2.306-.334c-.184-.263-.471-.581-.96-.989-.68-.564-.44-1.522-.039-2.127.53-1.022 3.26-2.322 3.106-3.956-.056-.594-.15-1.368-.702-1.898-.02.22.017.432.017.432s-.227-.289-.34-.683c-.112-.15-.2-.199-.319-.4-.085.233-.073.503-.073.503s-.186-.437-.216-.807c-.11.166-.137.48-.137.48s-.241-.69-.186-1.062c-.11-.323-.436-.965-.343-2.424.6.421 1.924.321 2.44-.439.171-.251.288-.939-.086-2.293-.24-.868-.835-2.16-1.066-2.651l-.028.02c.122.395.374 1.223.47 1.625.293 1.218.372 1.642.234 2.204-.116.488-.397.808-1.107 1.165-.71.358-1.653-.514-1.713-.562-.69-.55-1.224-1.447-1.284-1.883-.062-.477.275-.763.445-1.153-.243.07-.514.192-.514.192s.323-.334.722-.624c.165-.109.262-.178.436-.323a9.762 9.762 0 0 0-.456.003s.42-.227.855-.392c-.318-.014-.623-.003-.623-.003s.937-.419 1.678-.727c.509-.208 1.006-.147 1.286.257.367.53.752.817 1.569.996.501-.223.653-.337 1.284-.509.554-.61.99-.688.99-.688s-.216.198-.274.51c.314-.249.66-.455.66-.455s-.134.164-.259.426l.03.043c.366-.22.797-.394.797-.394s-.123.156-.268.358c.277-.002.838.012 1.056.037 1.285.028 1.552-1.374 2.045-1.55.618-.22.894-.353 1.947.68.903.888 1.609 2.477 1.259 2.833-.294.295-.874-.115-1.516-.916a3.466 3.466 0 0 1-.716-1.562 1.533 1.533 0 0 0-.497-.85s.23.51.23.96c0 .246.03 1.165.424 1.68-.039.076-.057.374-.1.43-.458-.554-1.443-.95-1.604-1.067.544.445 1.793 1.468 2.273 2.449.453.927.186 1.777.416 1.997.065.063.976 1.197 1.15 1.767.306.994.019 2.038-.381 2.685l-1.117.174c-.163-.045-.273-.068-.42-.153.08-.143.241-.5.243-.572l-.063-.111c-.348.492-.93.97-1.414 1.245-.633.359-1.363.304-1.838.156-1.348-.415-2.623-1.327-2.93-1.566 0 0-.01.191.048.234.34.383 1.119 1.077 1.872 1.56l-1.605.177.759 5.908c-.337.048-.39.071-.757.124-.325-1.147-.946-1.895-1.624-2.332-.599-.384-1.424-.47-2.214-.314l-.05.059a2.851 2.851 0 0 1 1.863.444c.654.413 1.181 1.481 1.375 2.124.248.822.42 1.7-.248 2.632-.476.662-1.864 1.028-2.986.237.3.481.705.876 1.25.95.809.11 1.577-.03 2.106-.574.452-.464.69-1.434.628-2.456l.714-.104.258 1.834 11.827-1.424z"
      />
    </svg>
  );
}

// AI MODEL LOGOS
function GeminiIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="geminiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4E82EE" />
          <stop offset="50%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <title>Google Gemini</title>
      <path
        fill="url(#geminiGrad)"
        d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
      />
    </svg>
  );
}

function GrokIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>xAI Grok</title>
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

function OpenAiIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>OpenAI</title>
      <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
    </svg>
  );
}

function OpenRouterIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>OpenRouter</title>
      <path
        d="M12 2.5L3.5 7.5v9l8.5 5 8.5-5v-9L12 2.5z"
        stroke="#6366F1"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 12L3.5 7.5M12 12v9.5M12 12l8.5-4.5"
        stroke="#818CF8"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="#EC4899" />
    </svg>
  );
}

function PollinationsIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <title>Pollinations.ai</title>
      <circle cx="12" cy="7.2" r="3.2" fill="#FF5E7E" fillOpacity="0.85" />
      <circle cx="16.2" cy="9.6" r="3.2" fill="#FFAE33" fillOpacity="0.85" />
      <circle cx="16.2" cy="14.4" r="3.2" fill="#38EF7D" fillOpacity="0.85" />
      <circle cx="12" cy="16.8" r="3.2" fill="#00C9FF" fillOpacity="0.85" />
      <circle cx="7.8" cy="14.4" r="3.2" fill="#92FE9D" fillOpacity="0.85" />
      <circle cx="7.8" cy="9.6" r="3.2" fill="#EC4899" fillOpacity="0.85" />
      <circle cx="12" cy="12" r="2" fill="#FFFFFF" />
    </svg>
  );
}

function renderLogo(id: string) {
  switch (id) {
    case 'github':
      return <GitHubIcon className="w-5 h-5 text-slate-800 dark:text-white" />;
    case 'sentry':
      return <SentryIcon className="w-5 h-5 text-[#FF3465] dark:text-[#FF4A75]" />;
    case 'slack':
      return <SlackIcon className="w-5 h-5" />;
    case 'gemini':
      return <GeminiIcon className="w-5 h-5" />;
    case 'grok':
      return <GrokIcon className="w-5 h-5 text-slate-900 dark:text-white" />;
    case 'openai':
      return <OpenAiIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
    case 'openrouter':
      return <OpenRouterIcon className="w-5 h-5" />;
    case 'pollinations':
      return <PollinationsIcon className="w-5 h-5" />;
    case 'gitlab':
      return <GitLabIcon className="w-5 h-5" />;
    case 'bitbucket':
      return <BitbucketIcon className="w-5 h-5" />;
    case 'datadog':
      return <DatadogIcon className="w-5 h-5" />;
    default:
      return null;
  }
}

export function IntegrationsOrbitClient() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [filter, setFilter] = React.useState<'all' | 'ai' | 'dev'>('all');
  const [isInView, setIsInView] = React.useState(false);
  const [hasEntered, setHasEntered] = React.useState(false);
  const [isTabHidden, setIsTabHidden] = React.useState(false);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [focusedId, setFocusedId] = React.useState<string | null>(null);
  const [activeRect, setActiveRect] = React.useState<DOMRect | null>(null);

  const activeConnectorId = activeId || hoveredId || focusedId;
  const allConnectors = React.useMemo(
    () => [
      ...INTEGRATIONS_CONTENT.ready,
      ...INTEGRATIONS_CONTENT.ai,
      ...INTEGRATIONS_CONTENT.soon,
    ],
    []
  );

  const activeConnector = React.useMemo(
    () => allConnectors.find((c) => c.id === activeConnectorId) || null,
    [allConnectors, activeConnectorId]
  );

  // IntersectionObserver to pause when offscreen
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const inView = entry.isIntersecting && entry.intersectionRatio > 0.12;
        setIsInView(inView);
        if (inView) {
          setHasEntered(true);
        }
      },
      { threshold: [0, 0.12, 0.5] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Visibility listener for background tabs
  React.useEffect(() => {
    const handleVis = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVis);
    return () => document.removeEventListener('visibilitychange', handleVis);
  }, []);

  // Global escape and tap-outside listeners
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
        setHoveredId(null);
        setFocusedId(null);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setActiveId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  // Track button position for floating card
  const handleInteraction = (
    c: IntegrationConnector,
    el: HTMLElement | null,
    type: 'hover' | 'focus' | 'click'
  ) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setActiveRect(rect);

    if (type === 'hover') {
      setHoveredId(c.id);
    } else if (type === 'focus') {
      setFocusedId(c.id);
    } else if (type === 'click') {
      setActiveId((prev) => (prev === c.id ? null : c.id));
    }
  };

  const handleLeave = () => {
    setHoveredId(null);
  };

  const handleBlur = () => {
    setFocusedId(null);
  };

  const isPaused = !isInView || isTabHidden || !!activeConnectorId;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Orbit Filter Controls */}
      <div className="flex items-center gap-1.5 p-1 rounded-full bg-surface/80 dark:bg-[#121622]/80 backdrop-blur-md border border-border-subtle shadow-xs mb-8 z-30">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono transition-all ${
            filter === 'all'
              ? 'bg-pink-500 text-white font-semibold shadow-xs shadow-pink-500/30'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Systems (11)</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter('ai')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono transition-all ${
            filter === 'ai'
              ? 'bg-purple-600 text-white font-semibold shadow-xs shadow-purple-500/30'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-pink-300" />
          <span>AI Models (5)</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter('dev')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono transition-all ${
            filter === 'dev'
              ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900 font-semibold shadow-xs'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Dev Stack (6)</span>
        </button>
      </div>

      {/* 3-Ring Solar System Container */}
      <div
        ref={containerRef}
        data-paused={isPaused ? 'true' : 'false'}
        data-entered={hasEntered ? 'true' : 'false'}
        className="relative w-full max-w-[640px] mx-auto aspect-square flex items-center justify-center select-none"
        style={
          {
            '--radius-inner': 'clamp(82px, 16vw, 115px)',
            '--radius-middle': 'clamp(136px, 26vw, 188px)',
            '--radius-outer': 'clamp(185px, 36vw, 258px)',
            '--size-card': 'clamp(42px, 6.5vw, 52px)',
            '--size-center': 'clamp(54px, 8.5vw, 72px)',
            '--speed-inner': `${ORBIT_TUNABLES.inner.speedSeconds}s`,
            '--speed-middle': `${ORBIT_TUNABLES.middle.speedSeconds}s`,
            '--speed-outer': `${ORBIT_TUNABLES.outer.speedSeconds}s`,
          } as React.CSSProperties
        }
      >
        {/* Ambient Radial Gradient Glow */}
        <div
          className="absolute inset-0 rounded-full bg-radial from-pink-500/10 via-purple-500/5 to-transparent blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        {/* 1. OUTER ORBIT RING (Roadmap Stack - Dashed) */}
        <div
          className={`absolute rounded-full border border-dashed border-border-strong/60 dark:border-white/15 pointer-events-none transition-all duration-700 ${
            filter === 'ai' ? 'opacity-20 scale-95' : hasEntered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
          }`}
          style={{
            width: 'calc(var(--radius-outer) * 2)',
            height: 'calc(var(--radius-outer) * 2)',
          }}
          aria-hidden="true"
        />

        {/* 2. MIDDLE ORBIT RING (AI Models - Subtle Indigo/Purple Glow) */}
        <div
          className={`absolute rounded-full border border-purple-500/35 dark:border-purple-400/30 pointer-events-none transition-all duration-700 ${
            filter === 'dev' ? 'opacity-20 scale-95' : hasEntered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
          }`}
          style={{
            width: 'calc(var(--radius-middle) * 2)',
            height: 'calc(var(--radius-middle) * 2)',
          }}
          aria-hidden="true"
        />

        {/* 3. INNER ORBIT RING (Ready Developer Stack - Solid Pink) */}
        <div
          className={`absolute rounded-full border border-pink-500/40 dark:border-pink-500/30 pointer-events-none transition-all duration-700 ${
            filter === 'ai' ? 'opacity-20 scale-95' : hasEntered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
          }`}
          style={{
            width: 'calc(var(--radius-inner) * 2)',
            height: 'calc(var(--radius-inner) * 2)',
          }}
          aria-hidden="true"
        />

        {/* CENTER BADGE: Meridian Logo with Soft Pulsing Glow */}
        <div
          className={`relative z-20 flex items-center justify-center rounded-full bg-surface/90 dark:bg-[#0c0f17]/90 backdrop-blur-xl border border-pink-500/40 shadow-xl transition-all duration-700 ${
            hasEntered ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
          style={{
            width: 'var(--size-center)',
            height: 'var(--size-center)',
          }}
        >
          <div
            className="absolute -inset-2.5 rounded-full bg-pink-500/25 blur-md animate-pulse pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative flex items-center justify-center w-full h-full p-2.5">
            <Image
              src="/brand/meridian-icon.svg"
              alt="Meridian Core"
              width={44}
              height={44}
              className="w-full h-full object-contain drop-shadow-md"
              priority
            />
          </div>
        </div>

        {/* INNER ORBIT: Ready Dev Stack (Clockwise) */}
        <div
          className={`absolute inset-0 flex items-center justify-center pointer-events-none orbit-ring-inner transition-opacity duration-500 ${
            filter === 'ai' ? 'opacity-20 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            animation: 'orbitSpinClockwise var(--speed-inner) linear infinite',
            animationPlayState: isPaused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          {INTEGRATIONS_CONTENT.ready.map((connector, idx) => {
            const isSelected = activeConnectorId === connector.id;
            return (
              <div
                key={connector.id}
                className="absolute pointer-events-auto"
                style={{
                  width: 'var(--size-card)',
                  height: 'var(--size-card)',
                  top: '50%',
                  left: '50%',
                  margin: 'calc(-0.5 * var(--size-card)) 0 0 calc(-0.5 * var(--size-card))',
                  transform: `rotate(${connector.angleDeg}deg) translateX(var(--radius-inner)) rotate(-${connector.angleDeg}deg)`,
                  transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
                  opacity: hasEntered ? 1 : 0,
                  transitionDelay: `${250 + idx * 100}ms`,
                }}
              >
                <div
                  className="w-full h-full orbit-counter-inner"
                  style={{
                    animation:
                      'orbitCounterClockwise var(--speed-inner) linear infinite',
                    animationPlayState: isPaused ? 'paused' : 'running',
                  }}
                >
                  <button
                    type="button"
                    tabIndex={0}
                    aria-label={`${connector.name}, Ready. ${connector.category}. ${connector.description}`}
                    aria-expanded={isSelected}
                    onMouseEnter={(e) =>
                      handleInteraction(connector, e.currentTarget, 'hover')
                    }
                    onMouseLeave={handleLeave}
                    onFocus={(e) =>
                      handleInteraction(connector, e.currentTarget, 'focus')
                    }
                    onBlur={handleBlur}
                    onClick={(e) =>
                      handleInteraction(connector, e.currentTarget, 'click')
                    }
                    className={`relative w-full h-full rounded-2xl flex items-center justify-center p-2.5 transition-all duration-200 outline-hidden group ${
                      isSelected
                        ? 'scale-110 shadow-2xl bg-surface dark:bg-[#1a202c] border-2 border-emerald-400 ring-4 ring-emerald-500/20 z-30'
                        : 'bg-surface/85 dark:bg-[#111622]/85 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg hover:border-emerald-400/60 hover:scale-105'
                    }`}
                  >
                    <span
                      className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 shadow-xs shadow-emerald-400/80 ring-2 ring-surface dark:ring-[#111622]"
                      title="Ready"
                      aria-hidden="true"
                    />
                    {renderLogo(connector.id)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* MIDDLE ORBIT: AI Reasoning Models (Counter-Clockwise) */}
        <div
          className={`absolute inset-0 flex items-center justify-center pointer-events-none orbit-ring-middle transition-opacity duration-500 ${
            filter === 'dev' ? 'opacity-20 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            animation: 'orbitSpinCounterClockwise var(--speed-middle) linear infinite',
            animationPlayState: isPaused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          {INTEGRATIONS_CONTENT.ai.map((connector, idx) => {
            const isSelected = activeConnectorId === connector.id;
            return (
              <div
                key={connector.id}
                className="absolute pointer-events-auto"
                style={{
                  width: 'var(--size-card)',
                  height: 'var(--size-card)',
                  top: '50%',
                  left: '50%',
                  margin: 'calc(-0.5 * var(--size-card)) 0 0 calc(-0.5 * var(--size-card))',
                  transform: `rotate(${connector.angleDeg}deg) translateX(var(--radius-middle)) rotate(-${connector.angleDeg}deg)`,
                  transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
                  opacity: hasEntered ? 1 : 0,
                  transitionDelay: `${450 + idx * 80}ms`,
                }}
              >
                <div
                  className="w-full h-full orbit-counter-middle"
                  style={{
                    animation:
                      'orbitClockwise var(--speed-middle) linear infinite',
                    animationPlayState: isPaused ? 'paused' : 'running',
                  }}
                >
                  <button
                    type="button"
                    tabIndex={0}
                    aria-label={`${connector.name}, AI Reasoning Engine. ${connector.category}. ${connector.description}`}
                    aria-expanded={isSelected}
                    onMouseEnter={(e) =>
                      handleInteraction(connector, e.currentTarget, 'hover')
                    }
                    onMouseLeave={handleLeave}
                    onFocus={(e) =>
                      handleInteraction(connector, e.currentTarget, 'focus')
                    }
                    onBlur={handleBlur}
                    onClick={(e) =>
                      handleInteraction(connector, e.currentTarget, 'click')
                    }
                    className={`relative w-full h-full rounded-2xl flex items-center justify-center p-2.5 transition-all duration-200 outline-hidden group ${
                      isSelected
                        ? 'scale-110 shadow-2xl bg-surface dark:bg-[#1a202c] border-2 border-purple-400 ring-4 ring-purple-500/25 z-30'
                        : 'bg-surface/85 dark:bg-[#131724]/85 backdrop-blur-xl border border-purple-500/25 dark:border-purple-500/20 shadow-lg hover:border-purple-400 hover:scale-105'
                    }`}
                  >
                    {/* AI Sparkle Indicator Dot */}
                    <span
                      className="absolute top-1 right-1 w-2 h-2 rounded-full bg-pink-500 shadow-xs shadow-pink-400/80 ring-2 ring-surface dark:ring-[#111622]"
                      title="AI Engine"
                      aria-hidden="true"
                    />
                    {renderLogo(connector.id)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* OUTER ORBIT: Roadmap Connectors (Clockwise) */}
        <div
          className={`absolute inset-0 flex items-center justify-center pointer-events-none orbit-ring-outer transition-opacity duration-500 ${
            filter === 'ai' ? 'opacity-20 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            animation: 'orbitSpinClockwise var(--speed-outer) linear infinite',
            animationPlayState: isPaused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          {INTEGRATIONS_CONTENT.soon.map((connector, idx) => {
            const isSelected = activeConnectorId === connector.id;
            return (
              <div
                key={connector.id}
                className="absolute pointer-events-auto"
                style={{
                  width: 'var(--size-card)',
                  height: 'var(--size-card)',
                  top: '50%',
                  left: '50%',
                  margin: 'calc(-0.5 * var(--size-card)) 0 0 calc(-0.5 * var(--size-card))',
                  transform: `rotate(${connector.angleDeg}deg) translateX(var(--radius-outer)) rotate(-${connector.angleDeg}deg)`,
                  transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
                  opacity: hasEntered ? 1 : 0,
                  transitionDelay: `${750 + idx * 100}ms`,
                }}
              >
                <div
                  className="w-full h-full orbit-counter-outer"
                  style={{
                    animation:
                      'orbitCounterClockwise var(--speed-outer) linear infinite',
                    animationPlayState: isPaused ? 'paused' : 'running',
                  }}
                >
                  <button
                    type="button"
                    tabIndex={0}
                    aria-label={`${connector.name}, Soon. ${connector.category}. ${connector.description}`}
                    aria-expanded={isSelected}
                    onMouseEnter={(e) =>
                      handleInteraction(connector, e.currentTarget, 'hover')
                    }
                    onMouseLeave={handleLeave}
                    onFocus={(e) =>
                      handleInteraction(connector, e.currentTarget, 'focus')
                    }
                    onBlur={handleBlur}
                    onClick={(e) =>
                      handleInteraction(connector, e.currentTarget, 'click')
                    }
                    className={`relative w-full h-full rounded-2xl flex items-center justify-center p-2.5 transition-all duration-200 outline-hidden group ${
                      isSelected
                        ? 'scale-110 opacity-100 grayscale-0 shadow-2xl bg-surface dark:bg-[#1a202c] border-2 border-amber-400 ring-4 ring-amber-500/20 z-30'
                        : 'opacity-55 grayscale hover:grayscale-0 hover:opacity-100 bg-surface/75 dark:bg-[#111622]/75 backdrop-blur-md border border-dashed border-border-strong/70 dark:border-white/10 shadow-md hover:scale-105'
                    }`}
                  >
                    <span
                      className="absolute -top-1.5 -right-1.5 px-1 py-0.2 rounded-full text-[9px] font-mono font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 ring-1 ring-surface dark:ring-[#111622]"
                      title="Soon"
                      aria-hidden="true"
                    >
                      Soon
                    </span>
                    {renderLogo(connector.id)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* FLOATING DETAIL CARD */}
        {activeConnector && activeRect && (
          <FloatingDetailCard
            connector={activeConnector}
            anchorRect={activeRect}
            onClose={() => {
              setActiveId(null);
              setHoveredId(null);
              setFocusedId(null);
            }}
          />
        )}

        {/* CSS KEYFRAMES & PAUSE BEHAVIOR */}
        <style jsx global>{`
          @keyframes orbitSpinClockwise {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }

          @keyframes orbitSpinCounterClockwise {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(-360deg);
            }
          }

          @keyframes orbitCounterClockwise {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(-360deg);
            }
          }

          @keyframes orbitClockwise {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }

          div[data-paused="true"] .orbit-ring-inner,
          div[data-paused="true"] .orbit-counter-inner,
          div[data-paused="true"] .orbit-ring-middle,
          div[data-paused="true"] .orbit-counter-middle,
          div[data-paused="true"] .orbit-ring-outer,
          div[data-paused="true"] .orbit-counter-outer,
          .orbit-ring-inner:hover,
          .orbit-ring-middle:hover,
          .orbit-ring-outer:hover,
          .orbit-ring-inner:focus-within,
          .orbit-ring-middle:focus-within,
          .orbit-ring-outer:focus-within {
            animation-play-state: paused !important;
          }

          @media (prefers-reduced-motion: reduce) {
            .orbit-ring-inner,
            .orbit-counter-inner,
            .orbit-ring-middle,
            .orbit-counter-middle,
            .orbit-ring-outer,
            .orbit-counter-outer {
              animation: none !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
}

function FloatingDetailCard({
  connector,
  anchorRect,
  onClose,
}: {
  connector: IntegrationConnector;
  anchorRect: DOMRect;
  onClose: () => void;
}) {
  const cardWidth = 280;
  const cardHeight = 130;
  const padding = 16;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1000;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const targetX = anchorRect.left + anchorRect.width / 2 - cardWidth / 2;
  const clampedX = Math.max(padding, Math.min(vw - cardWidth - padding, targetX));

  const spaceAbove = anchorRect.top;
  const placeBelow = spaceAbove < cardHeight + padding + 10;
  const clampedY = placeBelow
    ? anchorRect.bottom + 10
    : anchorRect.top - cardHeight - 10;

  return (
    <div
      role="tooltip"
      aria-live="polite"
      className="fixed z-50 pointer-events-auto rounded-2xl p-4 bg-surface/95 dark:bg-[#0f131c]/95 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl transition-all duration-150 animate-in fade-in zoom-in-95 text-left"
      style={{
        width: `${cardWidth}px`,
        left: `${clampedX}px`,
        top: `${Math.max(padding, Math.min(vh - cardHeight - padding, clampedY))}px`,
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-sm font-bold text-text-primary">
          {connector.name}
        </span>
        {connector.type === 'ai' ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            <span>AI Model</span>
          </span>
        ) : connector.status === 'ready' ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Ready</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>Soon</span>
          </span>
        )}
      </div>

      <div className="text-[11px] font-mono text-pink-400 mb-1.5 font-medium">
        {connector.category}
      </div>

      <p className="text-[12px] text-text-secondary leading-relaxed">
        {connector.description}
      </p>

      <button
        type="button"
        onClick={onClose}
        className="absolute top-2.5 right-2.5 p-1 rounded-md text-text-muted hover:text-text-primary text-xs"
        aria-label="Close details"
      >
        ✕
      </button>
    </div>
  );
}
