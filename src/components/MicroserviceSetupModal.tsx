'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Project, ProjectConnectionStatus, api } from '@/lib/api';
import {
  X,
  Code,
  Terminal,
  Copy,
  Check,
  Sparkles,
  Zap,
  Server,
  Network,
  Radio,
  ExternalLink,
  Shield,
  Activity,
  Layers,
  ChevronDown,
  Info,
  ArrowRightLeft,
  Search,
  CheckCircle2,
  Globe,
  Smartphone,
  Cpu,
  Monitor,
} from 'lucide-react';

const EDGE_INGEST_URL =
  process.env.NEXT_PUBLIC_EDGE_GATEWAY_URL || 'https://api.meridian.example.com';

export type ConnectorType = 'meridian' | 'sentry' | 'serverless' | 'otel';
export type CategoryType = 'all' | 'backend' | 'frontend' | 'mobile' | 'serverless' | 'systems';

export interface PlatformDef {
  id: string;
  name: string;
  category: 'backend' | 'frontend' | 'mobile' | 'serverless' | 'systems';
  tag: string;
  color: string;
  badge: string;
  icon: (className?: string) => React.ReactNode;
  install?: {
    meridian?: string;
    sentry?: string;
    otel?: string;
  };
  filename: string;
  generateCode: (ctx: {
    connector: ConnectorType;
    dsn: string;
    env: string;
    storeUrl: string;
    envelopeUrl: string;
    publicKey: string;
    projectId: string;
    projectName: string;
  }) => string;
}

// -----------------------------------------------------------------
// Full 25+ Platform & Language Catalog with Official Brand Glyphs
// -----------------------------------------------------------------
const PLATFORMS: PlatformDef[] = [
  // --- BACKEND ---
  {
    id: 'python',
    name: 'Python',
    category: 'backend',
    tag: 'FastAPI, Flask, Django, Celery',
    color: '#3776AB',
    badge: 'Python 3.8+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M11.91 2C6.73 2 7.05 4.25 7.05 4.25L7.06 6.58H12.02V7.36H4.27C4.27 7.36 2 7.09 2 12.23C2 17.37 3.98 17.15 3.98 17.15H5.86V14.52C5.86 14.52 5.76 11.36 8.97 11.36H13.91C13.91 11.36 16.92 11.46 16.92 8.5V4.28C16.92 4.28 17.24 2 11.91 2ZM9.56 3.65C10.15 3.65 10.63 4.13 10.63 4.72C10.63 5.31 10.15 5.79 9.56 5.79C8.97 5.79 8.49 5.31 8.49 4.72C8.49 4.13 8.97 3.65 9.56 3.65Z" fill="#387eb8"/>
        <path d="M12.09 22C17.27 22 16.95 19.75 16.95 19.75L16.94 17.42H11.98V16.64H19.73C19.73 16.64 22 16.91 22 11.77C22 6.63 20.02 6.85 20.02 6.85H18.14V9.48C18.14 9.48 18.24 12.64 15.03 12.64H10.09C10.09 12.64 7.08 12.54 7.08 15.5V19.72C7.08 19.72 6.76 22 12.09 22ZM14.44 20.35C13.85 20.35 13.37 19.87 13.37 19.28C13.37 18.69 13.85 18.21 14.44 18.21C15.03 18.21 15.51 18.69 15.51 19.28C15.51 19.87 15.03 20.35 14.44 20.35Z" fill="#ffe052"/>
      </svg>
    ),
    install: {
      meridian: 'pip install meridian',
      sentry: 'pip install sentry-sdk',
      otel: 'pip install opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp',
    },
    filename: 'main.py',
    generateCode: ({ connector, dsn, env, storeUrl, publicKey, projectName }) => {
      if (connector === 'meridian') {
        return `import meridian\n\nmeridian.init(\n    dsn="${dsn}",\n    environment="${env}",\n    traces_sample_rate=1.0,\n)\n\n# Uncaught exceptions & 500 errors in FastAPI/Flask are triaged automatically.\n# Test error: raise RuntimeError("Manual test crash for ${projectName}")`;
      }
      if (connector === 'sentry') {
        return `# Sentry Migration: Point your existing sentry-sdk DSN to Meridian\nimport sentry_sdk\n\nsentry_sdk.init(\n    dsn="${dsn}",\n    environment="${env}",\n    traces_sample_rate=1.0,\n)`;
      }
      if (connector === 'serverless') {
        return `import json, urllib.request, uuid, datetime\n\ndef report_to_meridian(exc: Exception, context: dict = None):\n    """Zero-dependency error dispatcher for AWS Lambda & Cloud Functions."""\n    payload = {\n        "event_id": uuid.uuid4().hex,\n        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",\n        "platform": "python",\n        "level": "error",\n        "environment": "${env}",\n        "message": str(exc),\n        "exception": {"values": [{"type": type(exc).__name__, "value": str(exc)}]}\n    }\n    req = urllib.request.Request(\n        "${storeUrl}",\n        data=json.dumps(payload).encode(),\n        headers={"Content-Type": "application/json", "X-Meridian-Key": "${publicKey}"}\n    )\n    try:\n        urllib.request.urlopen(req, timeout=3)\n    except Exception as e:\n        print(f"[Meridian] Delivery failed: {e}")`;
      }
      return `# OpenTelemetry OTLP Exporter pointing to Meridian\nfrom opentelemetry import trace\nfrom opentelemetry.sdk.trace import TracerProvider\nfrom opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter\n\nexporter = OTLPSpanExporter(endpoint="${storeUrl.replace('/store/', '/envelope/')}", headers={"X-Meridian-Key": "${publicKey}"})`;
    },
  },
  {
    id: 'node',
    name: 'Node.js / Express',
    category: 'backend',
    tag: 'Express, Fastify, NestJS, Koa',
    color: '#68A063',
    badge: 'Node 16+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7.8V16.2L12 22L22 16.2V7.8L12 2ZM12 4.3L19.5 8.7V15.3L12 19.7L4.5 15.3V8.7L12 4.3Z" fill="#68A063"/>
      </svg>
    ),
    install: {
      meridian: 'npm install @meridian/node',
      sentry: 'npm install @sentry/node',
      otel: 'npm install @opentelemetry/sdk-node @opentelemetry/exporter-trace-otlp-http',
    },
    filename: 'server.js',
    generateCode: ({ connector, dsn, env, storeUrl, publicKey }) => {
      if (connector === 'meridian') {
        return `const Meridian = require("@meridian/node");\n\nMeridian.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n  tracesSampleRate: 1.0,\n});\n\n// Unhandled rejections and exceptions are automatically triaged`;
      }
      if (connector === 'sentry') {
        return `// Keep existing Sentry package — update DSN to Meridian:\nconst Sentry = require("@sentry/node");\n\nSentry.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n});`;
      }
      return `// Zero-dependency native fetch forwarder\nasync function reportError(err) {\n  await fetch("${storeUrl}", {\n    method: "POST",\n    headers: { "Content-Type": "application/json", "X-Meridian-Key": "${publicKey}" },\n    body: JSON.stringify({ message: err.message, level: "error", environment: "${env}" })\n  });\n}`;
    },
  },
  {
    id: 'go',
    name: 'Go',
    category: 'backend',
    tag: 'Gin, Fiber, Echo, Net/HTTP',
    color: '#00ADD8',
    badge: 'Go 1.18+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M2 12.5C2 7.8 5.8 4 10.5 4C14.1 4 17.2 6.3 18.4 9.5H15.9C14.9 7.7 12.8 6.5 10.5 6.5C7.2 6.5 4.5 9.2 4.5 12.5C4.5 15.8 7.2 18.5 10.5 18.5C13 18.5 15.1 17 16 14.8H10.5V12.5H18.8C18.9 12.9 19 13.4 19 13.9C18.7 18.4 15 22 10.5 22C5.8 22 2 17.2 2 12.5Z" fill="#00ADD8"/>
      </svg>
    ),
    install: {
      meridian: 'go get github.com/meridian/meridian-go',
      sentry: 'go get github.com/getsentry/sentry-go',
      otel: 'go get go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp',
    },
    filename: 'main.go',
    generateCode: ({ connector, dsn, env }) => {
      if (connector === 'meridian') {
        return `package main\n\nimport (\n\t"time"\n\t"github.com/meridian/meridian-go"\n)\n\nfunc main() {\n\tmeridian.Init(meridian.ClientOptions{\n\t\tDsn: "${dsn}",\n\t\tEnvironment: "${env}",\n\t})\n\tdefer meridian.Flush(2 * time.Second)\n}`;
      }
      return `package main\n\nimport (\n\t"time"\n\t"github.com/getsentry/sentry-go"\n)\n\nfunc main() {\n\tsentry.Init(sentry.ClientOptions{\n\t\tDsn: "${dsn}",\n\t\tEnvironment: "${env}",\n\t})\n\tdefer sentry.Flush(2 * time.Second)\n}`;
    },
  },
  {
    id: 'java',
    name: 'Java / Spring',
    category: 'backend',
    tag: 'Spring Boot, Gradle, Maven',
    color: '#EA2D2E',
    badge: 'Java 11+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M8.5 17.5C8.5 17.5 12 18.5 15.5 17.5C14.5 19.5 10 20 8.5 17.5ZM7.5 14.5C7.5 14.5 12 16 16.5 14.5C15 17 9 17 7.5 14.5ZM12 3C10.5 5.5 13.5 7.5 12 10.5C10.5 7.5 13.5 5.5 12 3Z" stroke="#EA2D2E" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    install: {
      meridian: 'implementation "io.meridian:meridian-spring-boot-starter:1.0.0"',
      sentry: 'implementation "io.sentry:sentry-spring-boot-starter:7.0.0"',
    },
    filename: 'application.yml',
    generateCode: ({ dsn, env }) => `meridian:\n  dsn: "${dsn}"\n  environment: "${env}"\n  traces-sample-rate: 1.0\n  send-default-pii: false`,
  },
  {
    id: 'csharp',
    name: 'C# / .NET',
    category: 'backend',
    tag: 'ASP.NET Core, .NET 8, MAUI',
    color: '#512BD4',
    badge: '.NET 6/7/8',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#512BD4"/>
        <path d="M6.5 14.5L9.5 9.5H11L8 14.5H6.5ZM12.5 14.5V9.5H14.5C15.8 9.5 16.8 10.5 16.8 12C16.8 13.5 15.8 14.5 14.5 14.5H12.5ZM13.8 13.3H14.5C15.1 13.3 15.5 12.8 15.5 12C15.5 11.2 15.1 10.7 14.5 10.7H13.8V13.3Z" fill="white"/>
      </svg>
    ),
    install: {
      meridian: 'dotnet add package Meridian.AspNetCore',
      sentry: 'dotnet add package Sentry.AspNetCore',
    },
    filename: 'Program.cs',
    generateCode: ({ dsn, env }) => `var builder = WebApplication.CreateBuilder(args);\nbuilder.WebHost.UseMeridian(o => {\n    o.Dsn = "${dsn}";\n    o.Environment = "${env}";\n    o.TracesSampleRate = 1.0;\n});`,
  },
  {
    id: 'php',
    name: 'PHP / Laravel',
    category: 'backend',
    tag: 'Laravel, Symfony, WordPress',
    color: '#777BB4',
    badge: 'PHP 8.0+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#777BB4"/>
        <path d="M6 14.5V9.5H8.5C9.5 9.5 10.2 10.2 10.2 11.2C10.2 12.2 9.5 12.8 8.5 12.8H7.3V14.5H6ZM7.3 11.7H8.3C8.8 11.7 9 11.5 9 11.2C9 10.8 8.8 10.6 8.3 10.6H7.3V11.7ZM11.2 14.5V9.5H12.5V11.5H14.5V9.5H15.8V14.5H14.5V12.6H12.5V14.5H11.2Z" fill="white"/>
      </svg>
    ),
    install: {
      meridian: 'composer require meridian/meridian-laravel',
      sentry: 'composer require sentry/sentry-laravel',
    },
    filename: '.env',
    generateCode: ({ dsn, env }) => `meridian_DSN="${dsn}"\nmeridian_ENVIRONMENT="${env}"\nmeridian_TRACES_SAMPLE_RATE=1.0`,
  },
  {
    id: 'ruby',
    name: 'Ruby on Rails',
    category: 'backend',
    tag: 'Rails, Sinatra, Sidekiq',
    color: '#CC342D',
    badge: 'Ruby 3.0+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M6 4L2 10L12 21L22 10L18 4H6Z" stroke="#CC342D" strokeWidth="2" strokeLinejoin="round"/>
      </svg>
    ),
    install: {
      meridian: 'gem "meridian-ruby"',
      sentry: 'gem "sentry-ruby"',
    },
    filename: 'config/initializers/meridian.rb',
    generateCode: ({ dsn, env }) => `Meridian.init do |config|\n  config.dsn = "${dsn}"\n  config.environment = "${env}"\n  config.traces_sample_rate = 1.0\nend`,
  },
  {
    id: 'elixir',
    name: 'Elixir / Phoenix',
    category: 'backend',
    tag: 'Phoenix, Plug, OTP',
    color: '#4E2A8E',
    badge: 'Elixir 1.14+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M12 2C7 8 6 12 6 15C6 18.3 8.7 21 12 21C15.3 21 18 18.3 18 15C18 12 17 8 12 2Z" fill="#4E2A8E"/>
      </svg>
    ),
    install: {
      meridian: '{:meridian, "~> 1.0"}',
      sentry: '{:sentry, "~> 10.0"}',
    },
    filename: 'config/config.exs',
    generateCode: ({ dsn, env }) => `config :meridian,\n  dsn: "${dsn}",\n  environment_name: :${env},\n  enable_source_code_context: true`,
  },
  {
    id: 'rust',
    name: 'Rust',
    category: 'backend',
    tag: 'Actix, Axum, Tokio, Rocket',
    color: '#DEA584',
    badge: 'Rust 2021',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="7" stroke="#DEA584" strokeWidth="2"/>
        <path d="M12 2V5M12 19V22M2 12H5M19 12H22" stroke="#DEA584" strokeWidth="2"/>
      </svg>
    ),
    install: {
      meridian: 'cargo add meridian',
      sentry: 'cargo add sentry',
    },
    filename: 'src/main.rs',
    generateCode: ({ dsn, env }) => `fn main() {\n    let _guard = meridian::init((\n        "${dsn}",\n        meridian::ClientOptions {\n            environment: Some("${env}".into()),\n            ..Default::default()\n        },\n    ));\n}`,
  },
  {
    id: 'scala',
    name: 'Scala / Play',
    category: 'backend',
    tag: 'Play, Akka, ZIO, Cats',
    color: '#DC322F',
    badge: 'Scala 2/3',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M4 4C14 7 14 17 4 20V16C10 14 10 10 4 8V4Z" fill="#DC322F"/>
      </svg>
    ),
    install: {
      meridian: 'libraryDependencies += "io.meridian" %% "meridian-scala" % "1.0.0"',
      sentry: 'libraryDependencies += "io.sentry" % "sentry" % "7.0.0"',
    },
    filename: 'application.conf',
    generateCode: ({ dsn, env }) => `meridian.dsn = "${dsn}"\nmeridian.environment = "${env}"`,
  },
  {
    id: 'cpp',
    name: 'C / C++',
    category: 'systems',
    tag: 'Native C++, CMake, Qt, Unreal',
    color: '#00599C',
    badge: 'C++17/20',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M11.5 6L6.5 9V15L11.5 18L16.5 15V13H14.5V14L11.5 15.8L8.5 14V10L11.5 8.2L14.5 10H16.5V9L11.5 6Z" fill="#00599C"/>
      </svg>
    ),
    install: {
      meridian: 'vcpkg install meridian-native',
      sentry: 'vcpkg install sentry-native',
    },
    filename: 'main.cpp',
    generateCode: ({ dsn, env }) => `#include <meridian.h>\n\nint main() {\n    meridian_options_t *options = meridian_options_new();\n    meridian_options_set_dsn(options, "${dsn}");\n    meridian_options_set_environment(options, "${env}");\n    meridian_init(options);\n}`,
  },

  // --- FRONTEND & FULLSTACK ---
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'frontend',
    tag: 'App Router, Pages, SSR, Edge',
    color: '#000000',
    badge: 'Next 13/14/15',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M16 16L9.5 7.5V16.5" stroke="#FFFFFF" strokeWidth="2"/>
      </svg>
    ),
    install: {
      meridian: 'npx @meridian/wizard -i nextjs',
      sentry: 'npx @sentry/wizard@latest -i nextjs',
    },
    filename: 'sentry.client.config.ts',
    generateCode: ({ dsn, env }) => `import * as Sentry from "@sentry/nextjs";\n\nSentry.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n  tracesSampleRate: 1.0,\n});`,
  },
  {
    id: 'react',
    name: 'React',
    category: 'frontend',
    tag: 'Vite, CRA, Webpack, SPAs',
    color: '#61DAFB',
    badge: 'React 18/19',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(0 12 12)"/>
        <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(60 12 12)"/>
        <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(120 12 12)"/>
      </svg>
    ),
    install: {
      meridian: 'npm install @meridian/react',
      sentry: 'npm install @sentry/react',
    },
    filename: 'index.tsx',
    generateCode: ({ dsn, env }) => `import * as Sentry from "@sentry/react";\n\nSentry.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n  integrations: [Sentry.browserTracingIntegration()],\n});`,
  },
  {
    id: 'vue',
    name: 'Vue.js / Nuxt',
    category: 'frontend',
    tag: 'Vue 3, Nuxt 3, Vite',
    color: '#4FC08D',
    badge: 'Vue 3',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M2 3H6L12 13L18 3H22L12 21L2 3Z" fill="#4FC08D"/>
        <path d="M6 3H9.5L12 7.5L14.5 3H18L12 14L6 3Z" fill="#35495E"/>
      </svg>
    ),
    install: {
      meridian: 'npm install @meridian/vue',
      sentry: 'npm install @sentry/vue',
    },
    filename: 'main.js',
    generateCode: ({ dsn, env }) => `import { createApp } from "vue";\nimport * as Sentry from "@sentry/vue";\n\nconst app = createApp(App);\nSentry.init({\n  app,\n  dsn: "${dsn}",\n  environment: "${env}",\n});`,
  },
  {
    id: 'svelte',
    name: 'Svelte / SvelteKit',
    category: 'frontend',
    tag: 'Svelte 4/5, SvelteKit',
    color: '#FF3E00',
    badge: 'SvelteKit',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M19 7C16 4 11 4 8 7C5 10 5 15 8 18C11 21 16 21 19 18" stroke="#FF3E00" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    install: {
      meridian: 'npm install @meridian/sveltekit',
      sentry: 'npm install @sentry/sveltekit',
    },
    filename: 'src/hooks.client.ts',
    generateCode: ({ dsn, env }) => `import * as Sentry from "@sentry/sveltekit";\n\nSentry.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n});`,
  },
  {
    id: 'angular',
    name: 'Angular',
    category: 'frontend',
    tag: 'Angular 15-18, RxJS',
    color: '#DD0031',
    badge: 'Angular Ivy',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 5.5L3.5 17.5L12 22L20.5 17.5L22 5.5L12 2ZM12 4.5L18.5 7L17.3 16.5L12 19.5L6.7 16.5L5.5 7L12 4.5Z" fill="#DD0031"/>
      </svg>
    ),
    install: {
      meridian: 'npm install @meridian/angular-ivy',
      sentry: 'npm install @sentry/angular-ivy',
    },
    filename: 'app.config.ts',
    generateCode: ({ dsn, env }) => `import * as Sentry from "@sentry/angular-ivy";\n\nSentry.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n});`,
  },

  // --- MOBILE & DESKTOP ---
  {
    id: 'react-native',
    name: 'React Native',
    category: 'mobile',
    tag: 'Expo, Bare Workflow, iOS/Android',
    color: '#61DAFB',
    badge: 'Expo / RN',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <rect x="5" y="2" width="14" height="20" rx="3" stroke="#61DAFB" strokeWidth="2"/>
        <line x1="11" y1="18" x2="13" y2="18" stroke="#61DAFB" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    install: {
      meridian: 'npx @meridian/wizard -i react-native',
      sentry: 'npx @sentry/wizard@latest -i react-native',
    },
    filename: 'App.tsx',
    generateCode: ({ dsn, env }) => `import * as Sentry from "@sentry/react-native";\n\nSentry.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n});`,
  },
  {
    id: 'flutter',
    name: 'Flutter / Dart',
    category: 'mobile',
    tag: 'iOS, Android, Web, Desktop',
    color: '#02569B',
    badge: 'Flutter 3+',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M14 2L4 12L7.5 15.5L21 2H14ZM14 13L9 18L13 22H20L14 16L17.5 12.5L14 13Z" fill="#02569B"/>
      </svg>
    ),
    install: {
      meridian: 'flutter pub add meridian_flutter',
      sentry: 'flutter pub add sentry_flutter',
    },
    filename: 'lib/main.dart',
    generateCode: ({ dsn, env }) => `import 'package:sentry_flutter/sentry_flutter.dart';\n\nFuture<void> main() async {\n  await SentryFlutter.init(\n    (options) {\n      options.dsn = '${dsn}';\n      options.environment = '${env}';\n    },\n    appRunner: () => runApp(const MyApp()),\n  );\n}`,
  },
  {
    id: 'android',
    name: 'Android (Kotlin)',
    category: 'mobile',
    tag: 'Jetpack Compose, Java/Kotlin',
    color: '#3DDC84',
    badge: 'Android SDK',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M6 18H8V11H6V18ZM16 18H18V11H16V18ZM5 9C5 5.5 8 3 12 3C16 3 19 5.5 19 9H5Z" fill="#3DDC84"/>
      </svg>
    ),
    install: {
      meridian: 'implementation "io.meridian:meridian-android:1.0.0"',
      sentry: 'implementation "io.sentry:sentry-android:7.0.0"',
    },
    filename: 'AndroidManifest.xml',
    generateCode: ({ dsn, env }) => `<meta-data android:name="io.sentry.dsn" android:value="${dsn}" />\n<meta-data android:name="io.sentry.environment" android:value="${env}" />`,
  },
  {
    id: 'apple',
    name: 'Apple (Swift / ObjC)',
    category: 'mobile',
    tag: 'iOS, macOS, watchOS, visionOS',
    color: '#F05138',
    badge: 'Swift SPM',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M18.7 15.5C18.2 16.5 17.5 17.8 16.5 17.8C15.5 17.8 15.2 17.2 14.1 17.2C13 17.2 12.6 17.8 11.7 17.8C10.7 17.8 9.9 16.5 9.3 15.5C8.1 13.7 7.2 10.7 8.4 8.7C9 7.7 10.1 7.1 11.2 7.1C12.2 7.1 12.9 7.8 13.6 7.8C14.3 7.8 14.8 7.1 15.9 7.1C16.9 7.1 17.9 7.6 18.5 8.5C16.1 9.9 16.5 13.3 18.7 14.2V15.5Z" fill="#F05138"/>
      </svg>
    ),
    install: {
      meridian: 'dependencies: [.package(url: "https://github.com/meridian/meridian-cocoa", from: "1.0.0")]',
      sentry: 'dependencies: [.package(url: "https://github.com/getsentry/sentry-cocoa", from: "8.0.0")]',
    },
    filename: 'AppDelegate.swift',
    generateCode: ({ dsn, env }) => `import Sentry\n\nSentrySDK.start {\n    $0.dsn = "${dsn}"\n    $0.environment = "${env}"\n}`,
  },
  {
    id: 'electron',
    name: 'Electron',
    category: 'mobile',
    tag: 'Desktop cross-platform apps',
    color: '#47848F',
    badge: 'Electron',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" fill="#47848F"/>
        <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#47848F" strokeWidth="1.5" transform="rotate(30 12 12)"/>
        <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#47848F" strokeWidth="1.5" transform="rotate(-30 12 12)"/>
      </svg>
    ),
    install: {
      meridian: 'npm install @meridian/electron',
      sentry: 'npm install @sentry/electron',
    },
    filename: 'main.js',
    generateCode: ({ dsn, env }) => `const Sentry = require("@sentry/electron");\n\nSentry.init({\n  dsn: "${dsn}",\n  environment: "${env}",\n});`,
  },

  // --- SERVERLESS & CLOUD ---
  {
    id: 'lambda',
    name: 'AWS Lambda',
    category: 'serverless',
    tag: 'Python, Node.js, Java, Go Handlers',
    color: '#FF9900',
    badge: 'Serverless',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M4 19L9.5 5H14.5L20 19H16L12 8L8 19H4Z" fill="#FF9900"/>
      </svg>
    ),
    install: {
      meridian: 'pip install meridian',
      sentry: 'pip install sentry-sdk',
    },
    filename: 'lambda_function.py',
    generateCode: ({ dsn, env, storeUrl, publicKey }) => `import json, urllib.request, uuid, datetime\n\ndef report_error(err):\n    req = urllib.request.Request(\n        "${storeUrl}",\n        data=json.dumps({"event_id": uuid.uuid4().hex, "message": str(err), "environment": "${env}"}).encode(),\n        headers={"Content-Type": "application/json", "X-Meridian-Key": "${publicKey}"}\n    )\n    urllib.request.urlopen(req, timeout=3)\n\ndef lambda_handler(event, context):\n    try:\n        return {"statusCode": 200, "body": "OK"}\n    except Exception as e:\n        report_error(e)\n        raise e`,
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers',
    category: 'serverless',
    tag: 'V8 Isolate, Cloudflare Pages',
    color: '#F38020',
    badge: 'Edge Runtime',
    icon: (cls = 'w-4 h-4') => (
      <svg className={cls} viewBox="0 0 24 24" fill="none">
        <path d="M19 13C19 9.7 16.3 7 13 7C12.5 7 12 7.1 11.5 7.2C10.7 4.8 8.4 3 5.7 3C2.6 3 0 5.6 0 8.7C0 9.1 0.1 9.6 0.2 10C-0.3 11.3 0 12.8 1 13.8L19 13Z" fill="#F38020"/>
      </svg>
    ),
    filename: 'worker.ts',
    generateCode: ({ storeUrl, publicKey, env }) => `export default {\n  async fetch(req: Request, env: any, ctx: ExecutionContext) {\n    try {\n      return new Response("Hello");\n    } catch (err: any) {\n      ctx.waitUntil(\n        fetch("${storeUrl}", {\n          method: "POST",\n          headers: { "Content-Type": "application/json", "X-Meridian-Key": "${publicKey}" },\n          body: JSON.stringify({ message: err.message, environment: "${env}" })\n        })\n      );\n      throw err;\n    }\n  }\n};`,
  },

  // --- RAW / REST / OTEL ---
  {
    id: 'curl',
    name: 'cURL / Direct REST',
    category: 'systems',
    tag: 'Raw HTTP POST / Shell Scripts',
    color: '#10B981',
    badge: 'POSIX Shell',
    icon: (cls = 'w-4 h-4') => <Terminal className={`${cls} text-emerald-400`} />,
    filename: 'test-incident.sh',
    generateCode: ({ storeUrl, publicKey, env }) => `curl -X POST "${storeUrl}" \\\n  -H "X-Meridian-Key: ${publicKey}" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "event_id": "test_${Date.now()}",\n    "message": "Manual incident ping via direct cURL",\n    "level": "error",\n    "environment": "${env}"\n  }'`,
  },
];

interface MicroserviceSetupModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  initialConnector?: ConnectorType;
  initialLanguage?: string;
}

export default function MicroserviceSetupModal({
  project,
  isOpen,
  onClose,
  initialConnector = 'meridian',
  initialLanguage = 'python',
}: MicroserviceSetupModalProps) {
  // Default connector is strictly Meridian SDK
  const [activeConnector, setActiveConnector] = useState<ConnectorType>(initialConnector || 'meridian');
  const [activePlatformId, setActivePlatformId] = useState<string>(initialLanguage || 'python');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ProjectConnectionStatus | null>(null);

  const selectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialConnector) setActiveConnector(initialConnector);
  }, [initialConnector]);

  useEffect(() => {
    if (initialLanguage) setActivePlatformId(initialLanguage);
  }, [initialLanguage]);

  // Click outside to close selector
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(e.target as Node)) {
        setIsSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!project || !isOpen) return;

    let isMounted = true;
    const fetchStatus = async () => {
      try {
        const status = await api.getProjectConnectionStatus(project.project_id);
        if (isMounted) setConnectionStatus(status);
      } catch (e) {
        if (isMounted) {
          setConnectionStatus({
            project_id: project.project_id,
            has_events: false,
            status: 'waiting_for_events',
          });
        }
      }
    };

    fetchStatus();
    return () => {
      isMounted = false;
    };
  }, [project, isOpen]);

  // Filter platforms by category and search query
  const filteredPlatforms = useMemo(() => {
    return PLATFORMS.filter((p) => {
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  if (!isOpen || !project) return null;

  const host = EDGE_INGEST_URL.replace(/^https?:\/\//, '');
  const numericProjectId = project.numeric_id ?? 1;
  const dsnUrl = `https://${project.public_key}@${host}/${numericProjectId}`;
  const storeUrl = `${EDGE_INGEST_URL}/api/${project.project_id}/store/`;
  const envelopeUrl = `${EDGE_INGEST_URL}/api/${project.project_id}/envelope/`;
  const envName = project.environment || 'production';

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const currentPlatform = PLATFORMS.find((p) => p.id === activePlatformId) || PLATFORMS[0];
  const codeSnippet = currentPlatform.generateCode({
    connector: activeConnector,
    dsn: dsnUrl,
    env: envName,
    storeUrl,
    envelopeUrl,
    publicKey: project.public_key,
    projectId: project.project_id,
    projectName: project.name,
  });

  const installCmd =
    activeConnector === 'otel'
      ? currentPlatform.install?.otel || currentPlatform.install?.meridian
      : activeConnector === 'sentry'
      ? currentPlatform.install?.sentry || currentPlatform.install?.meridian
      : currentPlatform.install?.meridian;

  // AI Agent Prompt Generator
  const aiPrompt = `Configure crash and error telemetry for this microservice.
Target Service: "${project.name}" (ID: ${project.project_id})
Environment: ${envName}
Connector: ${
    activeConnector === 'meridian'
      ? 'Meridian Native SDK (Recommended)'
      : activeConnector === 'sentry'
      ? 'Sentry Drop-in Migration Protocol'
      : activeConnector === 'serverless'
      ? 'Zero-Dependency Serverless HTTP Wrapper'
      : 'OpenTelemetry (OTel / OTLP)'
  }
Platform/Language: ${currentPlatform.name} (${currentPlatform.tag})

--- CREDENTIALS ---
Meridian Gateway Endpoint: ${EDGE_INGEST_URL}
DSN: ${dsnUrl}
Direct Store Endpoint: ${storeUrl}
Envelope Endpoint: ${envelopeUrl}
Project Meridian Key: ${project.public_key}

--- INSTRUCTIONS FOR AI AGENT ---
1. Identify the application entry point and dependency file in this repository.
2. ${
    activeConnector === 'meridian'
      ? `Install '${installCmd || 'meridian'}' and initialize with DSN "${dsnUrl}" and environment "${envName}". Ensure unhandled errors are automatically triaged.`
      : activeConnector === 'sentry'
      ? `Maintain existing Sentry SDK setup. Update DSN configuration to "${dsnUrl}". Zero additional refactoring required.`
      : activeConnector === 'serverless'
      ? `Create a zero-dependency helper that forwards uncaught errors via HTTP POST to "${storeUrl}" with header 'X-Meridian-Key: ${project.public_key}'.`
      : `Configure OpenTelemetry OTLP exporter to "${envelopeUrl}" with header 'X-Meridian-Key: ${project.public_key}' and service.name: "${project.project_id}".`
  }
3. Add a test endpoint or deliberate error trigger to verify telemetry reaches Meridian.
4. Store credentials in environment variables (e.g. meridian_DSN="${dsnUrl}").`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-3xl max-h-[94vh] flex flex-col rounded-2xl bg-[#0e1015] border border-[#262930] shadow-2xl overflow-hidden text-[#e7e9ee]">
        {/* Header */}
        <div className="px-5 py-3 border-b border-[#262930] flex items-center justify-between bg-[#13151c]/90">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Connect &quot;{project.name}&quot;
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#1c1e26] text-[#8b90a0] border border-[#262930]">
                  {envName}
                </span>
                {connectionStatus?.has_events ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    Awaiting First Event
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#8b90a0] font-mono mt-0.5">
                ID: {project.project_id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8b90a0] hover:text-white hover:bg-[#1f222b] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Connector Architecture (Clean 4 Cards with Hover Tooltips) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#8b90a0] uppercase tracking-wider">
              <span>Step 1: Choose Ingestion Protocol</span>
              <span className="text-[10px] text-purple-400 font-sans capitalize">Default: Meridian SDK</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Connector 1: Meridian SDK (Default) */}
              <button
                type="button"
                onClick={() => setActiveConnector('meridian')}
                className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  activeConnector === 'meridian'
                    ? 'bg-[#1b1c26] border-purple-500/80 shadow-sm shadow-purple-500/20'
                    : 'bg-[#13141a] border-[#262930] hover:border-[#383d4a] hover:bg-[#171922]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Zap className={`w-3.5 h-3.5 ${activeConnector === 'meridian' ? 'text-purple-400' : 'text-[#8b90a0]'}`} />
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-medium border border-purple-500/30">
                    Default
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Meridian SDK</span>
                  <span title="Native SDK for new projects. Modern API with offline queueing & AST blame." className="text-[#8b90a0] hover:text-white cursor-help">
                    <Info className="w-3 h-3" />
                  </span>
                </div>
              </button>

              {/* Connector 2: Sentry Drop-in Migration */}
              <button
                type="button"
                onClick={() => setActiveConnector('sentry')}
                className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  activeConnector === 'sentry'
                    ? 'bg-[#1b1c26] border-purple-500/80 shadow-sm shadow-purple-500/20'
                    : 'bg-[#13141a] border-[#262930] hover:border-[#383d4a] hover:bg-[#171922]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <ArrowRightLeft className={`w-3.5 h-3.5 ${activeConnector === 'sentry' ? 'text-blue-400' : 'text-[#8b90a0]'}`} />
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-medium border border-blue-500/30">
                    Migration
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Sentry Drop-in</span>
                  <span title="Migrating from Sentry? Keep your existing SDK & code — just update your DSN to Meridian." className="text-[#8b90a0] hover:text-white cursor-help">
                    <Info className="w-3 h-3" />
                  </span>
                </div>
              </button>

              {/* Connector 3: Serverless Wrapper */}
              <button
                type="button"
                onClick={() => setActiveConnector('serverless')}
                className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  activeConnector === 'serverless'
                    ? 'bg-[#1b1c26] border-purple-500/80 shadow-sm shadow-purple-500/20'
                    : 'bg-[#13141a] border-[#262930] hover:border-[#383d4a] hover:bg-[#171922]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Server className={`w-3.5 h-3.5 ${activeConnector === 'serverless' ? 'text-amber-400' : 'text-[#8b90a0]'}`} />
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-medium border border-amber-500/30">
                    Zero-Dep
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Serverless</span>
                  <span title="Ultra-lightweight zero-dependency HTTP client for AWS Lambda, Cloudflare Workers, & edge functions." className="text-[#8b90a0] hover:text-white cursor-help">
                    <Info className="w-3 h-3" />
                  </span>
                </div>
              </button>

              {/* Connector 4: OpenTelemetry */}
              <button
                type="button"
                onClick={() => setActiveConnector('otel')}
                className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  activeConnector === 'otel'
                    ? 'bg-[#1b1c26] border-purple-500/80 shadow-sm shadow-purple-500/20'
                    : 'bg-[#13141a] border-[#262930] hover:border-[#383d4a] hover:bg-[#171922]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Network className={`w-3.5 h-3.5 ${activeConnector === 'otel' ? 'text-cyan-400' : 'text-[#8b90a0]'}`} />
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-medium border border-cyan-500/30">
                    OTLP
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">OpenTelemetry</span>
                  <span title="Export standard OpenTelemetry traces & exceptions directly into Meridian APM." className="text-[#8b90a0] hover:text-white cursor-help">
                    <Info className="w-3 h-3" />
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Platform & Language Selector (Comprehensive 25+ Framework Directory) */}
          <div className="space-y-1.5" ref={selectorRef}>
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#8b90a0] uppercase tracking-wider">
              <span>Step 2: Platform &amp; Language ({PLATFORMS.length} Supported)</span>
              <span className="text-[10px] text-text-muted font-sans font-normal">Click to change platform</span>
            </div>

            {/* Active Platform Pill & Dropdown Toggle */}
            <button
              type="button"
              onClick={() => setIsSelectorOpen(!isSelectorOpen)}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#13141a] border border-[#262930] hover:border-purple-500/50 transition-all text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  {currentPlatform.icon('w-4 h-4')}
                </div>
                <span className="font-semibold text-white">{currentPlatform.name}</span>
                <span className="text-[#8b90a0] text-[11px] truncate">({currentPlatform.tag})</span>
                <span className="hidden sm:inline-block text-[9px] px-1.5 py-0.2 rounded bg-[#1c1e28] text-purple-300 border border-[#2c303c]">
                  {currentPlatform.badge}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#8b90a0]">
                <span>Browse Platforms</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isSelectorOpen ? 'rotate-180 text-white' : ''}`} />
              </div>
            </button>

            {/* Expanded Directory Overlay */}
            {isSelectorOpen && (
              <div className="relative z-40 p-3 rounded-xl bg-[#12141c] border border-[#2c303c] shadow-2xl space-y-2.5 animate-in fade-in duration-100">
                {/* Search Bar & Category Filter */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#8b90a0]" />
                    <input
                      type="text"
                      placeholder="Search 25+ languages & frameworks (e.g. Django, Spring, Flutter, Rails)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[#0a0b0e] border border-[#262930] text-white placeholder-[#585c6c] focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                    {(['all', 'backend', 'frontend', 'mobile', 'serverless'] as CategoryType[]).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider capitalize whitespace-nowrap transition-colors ${
                          selectedCategory === cat
                            ? 'bg-purple-600 text-white'
                            : 'bg-[#181a24] text-[#8b90a0] hover:text-white hover:bg-[#202330]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Platforms Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                  {filteredPlatforms.map((p) => {
                    const isSelected = p.id === activePlatformId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setActivePlatformId(p.id);
                          setIsSelectorOpen(false);
                        }}
                        className={`flex items-center gap-2 p-2 rounded-lg text-left text-xs transition-colors ${
                          isSelected
                            ? 'bg-purple-600/20 text-white border border-purple-500/50'
                            : 'hover:bg-[#1a1c26] text-[#8b90a0] hover:text-white border border-transparent'
                        }`}
                      >
                        <div className="w-4 h-4 flex items-center justify-center shrink-0">
                          {p.icon('w-3.5 h-3.5')}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-white truncate text-[11px]">{p.name}</div>
                          <div className="text-[10px] text-[#8b90a0] truncate">{p.tag}</div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                      </button>
                    );
                  })}
                  {filteredPlatforms.length === 0 && (
                    <div className="col-span-3 text-center py-4 text-xs text-[#8b90a0]">
                      No matching platform found for &quot;{searchQuery}&quot;. You can use cURL / Direct REST for any runtime.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* DSN & Key Row */}
          <div className="p-2.5 rounded-xl bg-[#13141a] border border-[#262930] flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs">
            <div className="truncate flex-1 min-w-0 flex items-center gap-2">
              <span className="text-[#8b90a0] shrink-0 text-[11px]">Meridian DSN:</span>
              <span className="text-[#a5b4fc] select-all truncate">{dsnUrl}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(dsnUrl, 'dsn')}
                className="px-2.5 py-1 rounded-md bg-[#1c1e26] hover:bg-[#262930] text-[#e7e9ee] border border-[#262930] text-[11px] font-sans flex items-center gap-1 transition-colors"
              >
                {copiedKey === 'dsn' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'dsn' ? 'Copied' : 'Copy DSN'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy(project.public_key, 'key')}
                className="px-2.5 py-1 rounded-md bg-[#1c1e26] hover:bg-[#262930] text-[#8b90a0] hover:text-white border border-[#262930] text-[11px] font-sans flex items-center gap-1 transition-colors"
                title="Copy Meridian Key"
              >
                {copiedKey === 'key' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Key</span>
              </button>
            </div>
          </div>

          {/* AI AGENT PROMPT ACTION */}
          <div className="p-3 rounded-xl bg-gradient-to-r from-purple-950/40 via-[#151424] to-cyan-950/30 border border-purple-500/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                  AI Coding Agent Integration
                  <span title="Paste prompt into Cursor, Copilot, Antigravity, or Claude Code to auto-connect." className="text-[#8b90a0] hover:text-white cursor-help">
                    <Info className="w-3 h-3" />
                  </span>
                </div>
                <div className="text-[11px] text-[#9ba1b5] truncate">
                  Prompt customized for {currentPlatform.name} with live credentials
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(aiPrompt, 'ai-prompt')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs shadow-md shadow-purple-600/30 transition-all shrink-0 active:scale-95"
            >
              {copiedKey === 'ai-prompt' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Prompt Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy AI Prompt</span>
                </>
              )}
            </button>
          </div>

          {/* Interactive Code Snippet Box */}
          <div className="rounded-xl bg-[#13141a] border border-[#262930] overflow-hidden">
            <div className="px-3.5 py-1.5 bg-[#171922] border-b border-[#262930] flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-[#a5b4fc]">
                <Code className="w-3.5 h-3.5 text-purple-400" />
                <span>{currentPlatform.filename}</span>
                {installCmd && (
                  <span className="text-[11px] text-[#8b90a0] font-sans">
                    • <code className="text-[#e7e9ee] bg-[#0d0e12] px-1.5 py-0.2 rounded border border-[#262930]">{installCmd}</code>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(codeSnippet, 'code-snippet')}
                className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-xs font-medium transition-colors"
              >
                {copiedKey === 'code-snippet' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 font-mono text-xs text-[#e7e9ee] overflow-x-auto leading-relaxed bg-[#0a0b0e]">
              {codeSnippet}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#262930] bg-[#13141a] flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-[#8b90a0]">
            <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Switch to cURL / Direct REST anytime for an instant 5-second test incident.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#1f222b] hover:bg-[#2a2e3a] text-white text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
