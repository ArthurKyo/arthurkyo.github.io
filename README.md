# Portfólio — Arthur Pereira da Costa (ArthurKyo)

Portfólio Full-Stack interativo construído a partir dos projetos reais de [ArthurKyo](https://github.com/ArthurKyo) — combinando back-end de alta performance, segurança auditável, integração com hardware e front-end em movimento.

🌐 **Site publicado:** https://arthurkyo.github.io/

## Arquitetura & Destaques Técnicos

- **Hero 4K guiado por scroll (`ScrollVideoHero`)**: reprodução híbrida em hardware sincronizada ao scroll, com dissolução suave na paleta atmosférica contínua da página e pausa automática do decodificador fora da tela.
- **Manifesto "Wild Pill" (`WildManifesto`)**: coreografia via **Web Animations API** (`hairline → slit → circle → stadium 2:1`), curvas S orgânicas em SVG e replay reverso completo.
- **Galeria WebGL 3D sob demanda (`ProjectsRibbon3D`)**: fita 3D em **Three.js** (`CatmullRomCurve3` + `ShaderMaterial` GLSL com cantos arredondados analíticos e inversão de verso) carregada via `React.lazy`, pousando em uma grade 3×2 clicável conectada ao modal completo de arquitetura (`ProjectDetailModal`).
- **Pilares Glowing + Console de Engenharia (`GlowingPillars`, `LiveFlowGraph`, `SystemsLab`)**:
  - Cards com borda gradiente reativa (`motion/react` + `background-clip`) e aura isolada na GPU.
  - Grafo SVG em curvas Bézier com pacotes de dados em tempo real sincronizados ao motor de 10 regras da catraca Control iD (`FitManager`), quarentena IP+e-mail / MFA step-up (`Nexus+ Arquitetura`) e rotação JWT (`Auth API Multistack`).
- **Acessibilidade e fluidez**: zero re-renders de React durante o scroll, WebGL e cursores sob demanda (0% CPU ocioso), respeito nativo a `prefers-reduced-motion`, controle de **Motion** na navbar, paleta de comandos `⌘K` e currículo imprimível em PDF.

## Executar localmente

```bash
npm ci
npm test
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Publicação contínua (GitHub Pages)

O workflow em `.github/workflows/pages.yml` executa `npm ci`, `npm test`, `npm run build` e publica `dist/` automaticamente no GitHub Pages a cada push na branch `main`.
