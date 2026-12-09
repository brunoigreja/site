import { useEffect, useState, type FormEvent } from "react";

// ── DADOS DO ESCRITÓRIO ──────────────────────────────────────────────
const LEAD_ENDPOINT = "https://jcc-lead-flow.base44.app/api/public-routes/receber-lead";
const WHATSAPP_NUMBER = "554799281885"; // formato internacional, sem símbolos
const WHATSAPP_MSG = "Olá, Dr. João Cláudio. Gostaria de conversar sobre uma causa trabalhista.";
const OFFICE_QUERY = "Avenida Oscar Barcelos, 625, Ed. Cleidi Ana, 2º Andar, Sala 11-A, Centro, Rio do Sul, SC, 89167-027";
const OFFICE_LABEL = "Avenida Oscar Barcelos, nº 625, Ed. Cleidi Ana, 2º Andar, Sala 11-A, bairro Centro, Rio do Sul (SC), CEP: 89.167-027";

const AREAS = [
  { n: "01", t: "Rescisão Indireta", d: "Quando o empregador comete falta grave, a lei permite que você encerre o contrato sem abrir mão das verbas de uma dispensa sem justa causa." },
  { n: "02", t: "Horas Extras & Banco", d: "Trabalhou além da jornada e não recebeu, ou o banco de horas nunca fechou? Apuro o que é devido com cálculo técnico e jurisprudência atualizada." },
  { n: "03", t: "Assédio Moral", d: "Humilhação, perseguição e cobrança abusiva ferem a dignidade, e a lei assegura reparação." },
  { n: "04", t: "Acidente de Trabalho", d: "Acidente ou doença ocupacional pode gerar estabilidade, indenização e pensão mensal. Atuo na ação contra a empresa e na revisão do benefício junto ao INSS." },
  { n: "05", t: "Reconhecimento de Vínculo", d: "PJ de fachada, trabalho sem registro, terceirização fraudulenta: quando a realidade é de emprego, busco o reconhecimento do vínculo." },
  { n: "06", t: "Verbas Rescisórias", d: "Rescisão paga a menor ou fora do prazo? Confiro o cálculo e cobro a diferença, do aviso-prévio ao FGTS com a multa de 40%." },
];

const NUMBERS = [
  { k: "10+", v: "anos de atuação" },
  { k: "800", v: "causas conduzidas" },
  { k: "92%", v: "êxito em acordos" },
  { k: "24h", v: "para retorno" },
];

const METODO = [
  { t: "Atendimento", d: "onversa inicial sem custo. Você narra os fatos a serem explorados na sua ação." },
  { t: "Diagnóstico", d: "Análise documental e jurídica. Se não há possibilidade de êxito, seguimos com o processo." },
  { t: "Estratégia", d: "Definimos juntos: acordo extrajudicial, negociação, ação trabalhista ou defesa." },
  { t: "Execução", d: "Ajuízo a ação e conduzo o processo até o fim. Você acompanha cada etapa por um canal direto comigo." },
];

function App() {
  const [light, setLight] = useState(false);
  const [lead, setLead] = useState({ nome: "", whatsapp: "", area_direito: "", resumo_caso: "" });
  const [sendingLead, setSendingLead] = useState(false);
  const [leadFeedback, setLeadFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
  }, [light]);

  useEffect(() => {
    document.title = "João Cláudio Corrêa — Advocacia Trabalhista";
  }, []);

  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MSG)}`;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(OFFICE_QUERY)}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(OFFICE_QUERY)}`;

  const handleLeadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      nome: lead.nome.trim(),
      whatsapp: lead.whatsapp.replace(/\D/g, ""),
      area_direito: lead.area_direito,
      resumo_caso: lead.resumo_caso.trim(),
    };

    if (!payload.nome || !payload.whatsapp || !payload.area_direito) {
      setLeadFeedback({ type: "error", message: "Preencha seu nome, WhatsApp e área de interesse." });
      return;
    }

    if (payload.whatsapp.length < 10) {
      setLeadFeedback({ type: "error", message: "Informe o WhatsApp com DDD e pelo menos 10 números." });
      return;
    }

    setSendingLead(true);
    setLeadFeedback(null);

    try {
      const response = await fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        // A resposta pode não conter JSON, por exemplo em um erro do servidor.
      }
      const serverMessage =
        typeof result === "object" &&
        result !== null &&
        "mensagem" in result &&
        typeof result.mensagem === "string"
          ? result.mensagem
          : null;
      const registered =
        response.status === 201 &&
        typeof result === "object" &&
        result !== null &&
        "sucesso" in result &&
        result.sucesso === true;

      if (!response.ok || !registered) {
        throw new Error(serverMessage ?? `A API não confirmou o cadastro (HTTP ${response.status}).`);
      }

      setLead({ nome: "", whatsapp: "", area_direito: "", resumo_caso: "" });
      setLeadFeedback({ type: "success", message: "Lead registrado. Entraremos em contato em breve." });
    } catch (error) {
      setLeadFeedback({
        type: "error",
        message:
          error instanceof TypeError
            ? "Não foi possível conectar à API. Verifique sua conexão e a liberação de CORS para este domínio."
            : error instanceof Error
              ? error.message
              : "Ocorreu um erro inesperado ao enviar. Tente novamente ou fale conosco pelo WhatsApp.",
      });
    } finally {
      setSendingLead(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* TOP BAR */}
      <header className="fixed top-0 inset-x-0 z-40 backdrop-blur-md bg-background/70 border-b border-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <a href="#top" className="flex items-center">
            <img src="/logo.png" alt="João Cláudio Corrêa — Advocacia" className="h-30 w-auto object-contain" />
          </a>
          <nav className="hidden md:flex items-center gap-8 text-xs uppercase tracking-[0.25em] text-muted-foreground">
            <a href="#sobre" className="hover:text-gold transition">Sobre</a>
            <a href="#areas" className="hover:text-gold transition">Áreas</a>
            <a href="#metodo" className="hover:text-gold transition">Método</a>
            <a href="#contato" className="hover:text-gold transition">Contato</a>
          </nav>
          <button
            onClick={() => setLight(!light)}
            aria-label="Mudar cor da página"
            className="group relative h-10 px-4 rounded-full border border-gold/40 text-xs uppercase tracking-[0.2em] text-gold hover:bg-gold hover:text-primary-foreground transition flex items-center gap-2"
          >
            <span className="inline-block w-2 h-2 rounded-full bg-gold group-hover:bg-primary-foreground transition" />
            {light ? "Modo Noite" : "Modo Dia"}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section id="top" className="relative pt-28 pb-20 sm:pt-36 sm:pb-32 bg-noir grain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-12 gap-6 relative">
          <div className="hidden lg:flex col-span-1 flex-col items-center gap-6">
            <div className="vline w-px flex-1" />
            <span className="text-[10px] uppercase tracking-[0.5em] text-muted-foreground [writing-mode:vertical-rl] rotate-180">
              OAB · Desde 2008 atuando no Direito do Trabalho
            </span>
            <div className="vline w-px flex-1" />
          </div>

          <div className="col-span-12 lg:col-span-11">
            <div className="flex items-center gap-3 mb-8">
              <span className="font-mono text-xs text-gold">N.º 001 — Édition Spéciale</span>
              <span className="h-px flex-1 gold-rule" />
              <span className="font-mono text-xs text-muted-foreground">MMXXVI</span>
            </div>

            <h1 className="font-display text-[14vw] sm:text-[10vw] lg:text-[8.5rem] leading-[0.9] tracking-tighter">
              <span className="block italic font-light text-foreground/90">o direito</span>
              <span className="block text-gold font-semibold">de quem trabalha</span>
              <span className="block italic font-light text-foreground/60">não se negocia.</span>
            </h1>

            <div className="mt-12 grid grid-cols-12 gap-6 items-end">
              <p className="col-span-12 md:col-span-6 text-base sm:text-lg text-muted-foreground leading-relaxed border-l-2 border-gold pl-5">
                <span className="text-gold font-mono text-xs uppercase tracking-widest block mb-2">Manifesto</span>
                Sou <strong className="text-foreground">João Cláudio Corrêa</strong>, advogado trabalhista há mais de uma década dedico-me exclusivamente ao Direito do Trabalho. Não prometo resultados; comprometo-me com o que está ao meu alcance: estratégia bem definida, prova bem construída e presença em cada etapa do processo.
              </p>

              <div className="col-span-12 md:col-span-6 flex flex-col sm:flex-row gap-3 md:justify-end">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener"
                  className="group inline-flex items-center justify-center gap-3 px-7 h-14 rounded-full bg-gold-gradient text-primary-foreground font-medium shadow-gold hover:scale-[1.02] active:scale-[0.98] transition"
                >
                  <WhatsAppIcon />
                  <span>Falar no WhatsApp</span>
                  <span className="opacity-60 group-hover:translate-x-1 transition">→</span>
                </a>
                <a
                  href="#contato"
                  className="inline-flex items-center justify-center px-7 h-14 rounded-full border border-foreground/20 text-foreground hover:border-gold hover:text-gold transition"
                >
                  Agendar consulta
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE / numbers */}
      <section className="border-y border-border bg-card/40 overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee py-6 gap-16">
          {[...NUMBERS, ...NUMBERS, ...NUMBERS].map((n, i) => (
            <div key={i} className="flex items-baseline gap-3 px-4">
              <span className="font-display text-4xl text-gold">{n.k}</span>
              <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{n.v}</span>
              <span className="text-gold">✦</span>
            </div>
          ))}
        </div>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="py-24 sm:py-32 relative">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-12 gap-8 items-center">
          <div className="col-span-12 md:col-span-6">
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-gold">§ Sobre</span>
            <h2 className="font-display text-5xl sm:text-6xl mt-4 leading-[1.05]">
              João Cláudio Corrêa
              <br />
              <em className="text-gold not-italic">Advocacia e Consultoria Laboral</em>
            </h2>
            <div className="mt-8 space-y-5 text-muted-foreground leading-relaxed">
              <p>
                O escritório teve o seu início no ano de 2022, quando seu fundador, após adquirir mais de 10 anos de
                experiência na área laboral, decidiu fundá-lo com o objetivo de buscar soluções jurídicas de
                excelência aos seus clientes.
              </p>
              <p>
                Com vasta experiência no mundo do Direito do Trabalho, o escritório busca uma resolução dos
                conflitos laborais de forma inovadora, priorizando a resolução dos conflitos de modo extrajudicial e,
                quando ingressado na esfera judicial, com muita técnica e inovação, buscar soluções efetivas aos seus
                clientes.
              </p>
              <p>
                Temos como princípios basilares a{" "}
                <span className="text-foreground">ética, a moral, o compromisso e a responsabilidade</span> com a sua
                necessidade, sempre com intuito de atingir o resultado almejado, com o mínimo desgaste e a maior
                satisfação.
              </p>
              <p>Entre em contato conosco e agende uma consulta para dar o primeiro passo em direção a uma resolução legal bem-sucedida.</p>
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 relative">
            <img
              src="/joao-claudio-2.png"
              alt="João Cláudio Corrêa — Advogado Trabalhista"
              className="w-full rounded-sm shadow-deep object-cover"
            />
          </div>
        </div>
      </section>

      {/* ÁREAS */}
      <section id="areas" className="py-24 sm:py-32 bg-card/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.4em] text-gold">§ Áreas de atuação</span>
              <h2 className="font-display text-5xl sm:text-6xl mt-4 leading-[1.05] max-w-2xl">
                Seis frentes,
                <br />
                <em className="text-gold not-italic">uma só missão.</em>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-muted-foreground">
              Cada caso é precedido de análise gratuita de viabilidade. Você só segue se fizer sentido para você.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {AREAS.map((a) => (
              <article key={a.n} className="group bg-background p-8 hover:bg-card transition relative overflow-hidden">
                <div className="flex items-start justify-between mb-6">
                  <span className="font-mono text-xs text-muted-foreground">{a.n}</span>
                  <span className="text-gold opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-2 transition">→</span>
                </div>
                <h3 className="font-display text-2xl text-foreground mb-3 group-hover:text-gold transition">{a.t}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{a.d}</p>
                <div className="absolute bottom-0 left-0 h-px w-0 group-hover:w-full bg-gold transition-all duration-500" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MÉTODO */}
      <section id="metodo" className="py-24 sm:py-32 relative">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-20">
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-gold">§ Como trabalho</span>
            <h2 className="font-display text-5xl sm:text-6xl mt-4">
              Quatro atos. <em className="text-gold not-italic">Sem encenação.</em>
            </h2>
          </div>

          <ol className="relative">
            <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-px vline" />
            {METODO.map((s, i) => (
              <li key={s.t} className={`relative grid sm:grid-cols-2 gap-6 mb-12 ${i % 2 ? "sm:[direction:rtl]" : ""}`}>
                <div className="pl-12 sm:pl-0 sm:px-8 [direction:ltr]">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-xs text-gold">0{i + 1}</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <h3 className="font-display text-3xl text-foreground">{s.t}</h3>
                  <p className="text-muted-foreground mt-2">{s.d}</p>
                </div>
                <div className="hidden sm:block" />
                <div className="absolute left-4 sm:left-1/2 top-2 -translate-x-1/2 w-3 h-3 rounded-full bg-gold ring-4 ring-background" />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FORMULÁRIO DE CAPTAÇÃO */}
      <section className="py-24 sm:py-32 bg-noir grain border-y border-border">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-gold">§ Primeiro contato</span>
            <h2 className="font-display text-5xl sm:text-6xl mt-4">
              Conte como podemos <em className="text-gold not-italic">ajudar.</em>
            </h2>
            <p className="text-muted-foreground mt-5 max-w-2xl mx-auto">
              Preencha seus dados e nossa equipe entrará em contato para entender seu caso.
            </p>
          </div>

          <form onSubmit={handleLeadSubmit} className="grid sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="lead-name" className="block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                Nome
              </label>
              <input
                id="lead-name"
                name="nome"
                autoComplete="name"
                required
                maxLength={160}
                value={lead.nome}
                onChange={(event) => setLead({ ...lead, nome: event.target.value })}
                className="w-full h-12 rounded-sm border border-border bg-background/70 px-4 text-foreground outline-none focus:border-gold"
                placeholder="Seu nome completo"
              />
            </div>
            <div>
              <label htmlFor="lead-whatsapp" className="block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                WhatsApp
              </label>
              <input
                id="lead-whatsapp"
                name="whatsapp"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                required
                value={lead.whatsapp}
                onChange={(event) => setLead({ ...lead, whatsapp: event.target.value })}
                className="w-full h-12 rounded-sm border border-border bg-background/70 px-4 text-foreground outline-none focus:border-gold"
                placeholder="(00) 00000-0000"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lead-area" className="block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                Área de interesse
              </label>
              <select
                id="lead-area"
                name="area_direito"
                required
                value={lead.area_direito}
                onChange={(event) => setLead({ ...lead, area_direito: event.target.value })}
                className="w-full h-12 rounded-sm border border-border bg-background/70 px-4 text-foreground outline-none focus:border-gold"
              >
                <option value="" disabled>Selecione uma área</option>
                {["Trabalhista", "Cível", "Previdenciário", "Família", "Empresarial", "Outro"].map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lead-summary" className="block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                Resumo do caso <span className="normal-case tracking-normal">(opcional)</span>
              </label>
              <textarea
                id="lead-summary"
                name="resumo_caso"
                maxLength={5000}
                rows={4}
                value={lead.resumo_caso}
                onChange={(event) => setLead({ ...lead, resumo_caso: event.target.value })}
                className="w-full rounded-sm border border-border bg-background/70 px-4 py-3 text-foreground outline-none focus:border-gold"
                placeholder="Conte brevemente o que aconteceu"
              />
            </div>
            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="submit"
                disabled={sendingLead}
                className="inline-flex items-center justify-center gap-3 px-7 h-14 rounded-full bg-gold-gradient text-primary-foreground font-medium shadow-gold hover:scale-[1.02] active:scale-[0.98] transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sendingLead ? "Enviando..." : "Solicitar contato"}
                {!sendingLead && <span aria-hidden>→</span>}
              </button>
              {leadFeedback && (
                <p
                  role={leadFeedback.type === "error" ? "alert" : "status"}
                  className={leadFeedback.type === "success" ? "text-sm text-gold" : "text-sm text-red-400"}
                >
                  {leadFeedback.message}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* CONTATO + MAPA */}
      <section id="contato" className="py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-5">
              <span className="font-mono text-xs uppercase tracking-[0.4em] text-gold">§ Encontre o escritório</span>
              <h2 className="font-display text-5xl sm:text-6xl mt-4 leading-[1.05]">
                Venha tomar
                <br />
                <em className="text-gold not-italic">um café.</em>
              </h2>
              <p className="text-muted-foreground mt-6 leading-relaxed">
                Atendimento presencial com hora marcada, ou online via WhatsApp e Google Meet. O primeiro contato é
                sempre comigo.
              </p>

              <dl className="mt-10 space-y-6">
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.3em] text-gold">Endereço</dt>
                  <dd className="font-display text-xl mt-1">{OFFICE_LABEL}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.3em] text-gold">WhatsApp</dt>
                  <dd className="font-display text-xl mt-1">
                    <a href={wa} target="_blank" rel="noopener" className="hover:text-gold transition">
                      Fale agora →
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.3em] text-gold">Horário</dt>
                  <dd className="font-display text-xl mt-1">Seg–Sex · 09h às 18h</dd>
                </div>
              </dl>

              <a
                href={wa}
                target="_blank"
                rel="noopener"
                className="mt-10 inline-flex items-center gap-3 px-7 h-14 rounded-full bg-gold-gradient text-primary-foreground font-medium shadow-gold hover:scale-[1.02] transition"
              >
                <WhatsAppIcon /> Iniciar conversa
              </a>
            </div>

            <div className="col-span-12 lg:col-span-7">
              <div className="relative border border-gold/40 p-2 rounded-sm bg-card shadow-deep">
                <div className="absolute -top-3 left-6 px-3 bg-background font-mono text-xs uppercase tracking-[0.3em] text-gold">
                  Localização
                </div>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm">
                  <iframe
                    title="Mapa do escritório"
                    src={mapSrc}
                    width="100%"
                    height="100%"
                    style={{ border: 0, pointerEvents: "none", filter: light ? "none" : "invert(0.92) hue-rotate(180deg) saturate(0.7)" }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Abrir rota para o escritório no Google Maps"
                    className="absolute inset-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border bg-card/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-12 gap-6 items-center">
          <div className="col-span-12 md:col-span-5">
            <div className="font-display text-3xl text-gold">João Cláudio Corrêa</div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mt-1">Advocacia Trabalhista · OAB</p>
          </div>
          <div className="col-span-12 md:col-span-7 flex flex-wrap gap-x-8 gap-y-2 md:justify-end text-xs uppercase tracking-[0.25em] text-muted-foreground">
            <a href="#sobre" className="hover:text-gold">Sobre</a>
            <a href="#areas" className="hover:text-gold">Áreas</a>
            <a href="#metodo" className="hover:text-gold">Método</a>
            <a href="#contato" className="hover:text-gold">Contato</a>
          </div>
          <div className="col-span-12 h-px gold-rule my-2" />
          <div className="col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>© {new Date().getFullYear()} Corrêa Advocacia. Todos os direitos reservados.</span>
            <span className="font-mono">Conforme Provimento OAB nº 205/2021 — conteúdo meramente informativo.</span>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP */}
      <a href={wa} target="_blank" rel="noopener" aria-label="Falar no WhatsApp" className="fixed bottom-6 right-6 z-50 group">
        <span className="absolute inset-0 rounded-full bg-gold/40 blur-xl group-hover:bg-gold/60 transition" />
        <span className="relative flex items-center gap-2 pl-4 pr-5 h-14 rounded-full bg-gold-gradient text-primary-foreground shadow-gold font-medium">
          <WhatsAppIcon />
          <span className="hidden sm:inline">WhatsApp</span>
        </span>
      </a>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 0 1 8.413 3.488 11.82 11.82 0 0 1 3.48 8.414c-.003 6.555-5.338 11.891-11.893 11.891a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 0 0 1.51 5.26l-.998 3.648 3.977-.607zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}

export default App;
