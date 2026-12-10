'use client';

import { startTransition, useActionState, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ColorField, ThemePreview } from '@/components/admin/color-field';
import { HeroImagesField } from '@/components/admin/hero-images-field';
import { ImageField } from '@/components/admin/image-field';
import { LinksEditor } from '@/components/admin/links-editor';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Icon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { TextAreaField } from '@/components/ui/textarea';
import { DEFAULT_COLORS, SOCIAL_NETWORKS } from '@/lib/constants';
import { cn } from '@/lib/utils/cn';
import { contrastRatio, hexOrDefault, MIN_TEXT_CONTRAST } from '@/lib/utils/color';
import { saveSiteSettingsAction } from '@/modules/settings/actions';
import { MAX_FOOTER_LINKS, type SiteSettings } from '@/modules/settings/types';

const SECTIONS = [
  { id: 'identidade', label: 'Identidade' },
  { id: 'banner', label: 'Banner' },
  { id: 'inicio', label: 'Página inicial' },
  { id: 'cores', label: 'Cores' },
  { id: 'contato', label: 'Contato' },
  { id: 'rodape', label: 'Rodapé' },
] as const;

/** Formulário único com todas as configurações do site. */
export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveSiteSettingsAction, null);
  const errors: Record<string, string> = state && !state.ok ? (state.fieldErrors ?? {}) : {};
  const savedToken = state?.ok ? state : null;

  const [brand, setBrand] = useState(settings.colors.brand);
  const [accent, setAccent] = useState(settings.colors.accent);
  const [paper, setPaper] = useState(settings.colors.paper);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  // O envio é feito por aqui (e não por <form action>) para o formulário não
  // apagar o que foi digitado quando há um erro de validação.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  function restoreColors() {
    setBrand(DEFAULT_COLORS.brand);
    setAccent(DEFAULT_COLORS.accent);
    setPaper(DEFAULT_COLORS.paper);
  }

  const lowContrast =
    contrastRatio(
      hexOrDefault(brand, DEFAULT_COLORS.brand),
      hexOrDefault(paper, DEFAULT_COLORS.paper),
    ) < MIN_TEXT_CONTRAST;

  const heroImagesError = Object.entries(errors).find(
    ([key]) => key === 'heroImagePaths' || key.startsWith('heroImagePaths.'),
  )?.[1];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <nav aria-label="Seções das configurações" className="flex flex-wrap gap-2">
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="rounded-full border border-line-strong px-4 py-1.5 text-sm text-muted transition-colors hover:border-brand hover:text-brand"
          >
            {section.label}
          </a>
        ))}
      </nav>

      {state && !state.ok ? (
        <div role="alert" className="rounded-md border border-danger/35 bg-danger-soft p-4 text-sm text-danger">
          <p className="font-semibold">{state.message}</p>
          {Object.keys(errors).length > 0 ? (
            <ul className="mt-2 list-inside list-disc space-y-1">
              {Object.entries(errors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {/* ------------------------------------------------------------------ */}
      <Card id="identidade" className="scroll-mt-24">
        <CardHeader
          title="Identidade"
          description="Nome, descrição e as imagens que identificam a biblioteca."
        />
        <CardBody className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              name="siteName"
              label="Nome da biblioteca"
              required
              maxLength={80}
              defaultValue={settings.siteName}
              hint="Aparece no cabeçalho, no rodapé e na aba do navegador. Com duas ou mais palavras, a última fica em dourado no banner."
              error={errors.siteName}
            />
            <TextField
              name="tagline"
              label="Slogan"
              maxLength={120}
              defaultValue={settings.tagline}
              hint="Frase curta. É usada como descrição no Google quando a descrição abaixo estiver vazia."
              error={errors.tagline}
            />
            <TextAreaField
              name="description"
              label="Descrição da biblioteca"
              rows={3}
              maxLength={300}
              defaultValue={settings.description}
              hint="Aparece nos resultados do Google e ao compartilhar o site."
              error={errors.description}
              fieldClassName="md:col-span-2"
            />
          </div>

          <ImageField
            name="logoPath"
            label="Logotipo"
            kind="logo"
            shape="wide"
            fit="contain"
            initialPath={settings.logoPath}
            savedToken={savedToken}
            hint="Aparece no cabeçalho e no rodapé. Prefira PNG ou WebP com fundo transparente. Sem logotipo, o site mostra um livro dourado."
            error={errors.logoPath}
          />

          <ImageField
            name="faviconPath"
            label="Ícone da aba do navegador (favicon)"
            kind="favicon"
            shape="square"
            fit="contain"
            initialPath={settings.faviconPath}
            savedToken={savedToken}
            hint="Imagem quadrada, de preferência PNG com pelo menos 256 × 256 pixels."
            error={errors.faviconPath}
          />
        </CardBody>
      </Card>

      {/* ------------------------------------------------------------------ */}
      <Card id="banner" className="scroll-mt-24">
        <CardHeader
          title="Banner da página inicial"
          description="O grande destaque no topo do site."
        />
        <CardBody className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              name="heroEyebrow"
              label="Texto de abertura"
              maxLength={60}
              defaultValue={settings.hero.eyebrow}
              placeholder="Bem-vindo à"
              hint="A frase pequena, em letras espaçadas, acima do título."
              error={errors.heroEyebrow}
            />
            <TextField
              name="heroTitle"
              label="Título"
              maxLength={120}
              defaultValue={settings.hero.title}
              hint="Deixe em branco para usar o nome da biblioteca."
              error={errors.heroTitle}
            />
            <TextField
              name="heroSubtitle"
              label="Frase de apoio"
              maxLength={300}
              defaultValue={settings.hero.subtitle}
              placeholder="Descubra. Leia. Sonhe."
              error={errors.heroSubtitle}
              fieldClassName="md:col-span-2"
            />
            <TextField
              name="heroButtonLabel"
              label="Texto do botão"
              maxLength={40}
              defaultValue={settings.hero.buttonLabel}
              placeholder="Explorar o Catálogo"
              hint="Deixe o texto ou o endereço em branco para esconder o botão."
              error={errors.heroButtonLabel}
            />
            <TextField
              name="heroButtonUrl"
              label="Endereço do botão"
              maxLength={500}
              inputMode="url"
              defaultValue={settings.hero.buttonUrl}
              placeholder="/livros"
              hint="Uma página do site, como /livros, ou um endereço completo, como https://..."
              error={errors.heroButtonUrl}
            />
          </div>

          <HeroImagesField
            initialImages={settings.hero.images}
            savedToken={savedToken}
            error={heroImagesError}
          />
        </CardBody>
      </Card>

      {/* ------------------------------------------------------------------ */}
      <Card id="inicio" className="scroll-mt-24">
        <CardHeader
          title="Página inicial"
          description="Apresentação da biblioteca, no fim da página inicial."
        />
        <CardBody className="space-y-6">
          <div className="grid gap-4">
            <TextField
              name="aboutTitle"
              label="Título da apresentação"
              maxLength={120}
              defaultValue={settings.about.title}
              placeholder="Sobre a biblioteca"
              error={errors.aboutTitle}
            />
            <TextAreaField
              name="aboutText"
              label="Texto da apresentação"
              rows={6}
              maxLength={3000}
              defaultValue={settings.about.text}
              hint="Separe os parágrafos com uma linha em branco. Sem texto, a seção não aparece."
              error={errors.aboutText}
            />
          </div>

          <Switch
            name="showPopularSection"
            label="Mostrar a seção “Mais populares”"
            description="Recurso preparado para o futuro: a contagem de visitas dos livros será ligada na finalização da página do livro. Até lá, a seção continua vazia."
            defaultChecked={settings.showPopularSection}
          />
        </CardBody>
      </Card>

      {/* ------------------------------------------------------------------ */}
      <Card id="cores" className="scroll-mt-24">
        <CardHeader
          title="Cores"
          description="O texto sobre cada cor é escolhido automaticamente, claro ou escuro, para continuar legível."
          actions={
            <Button type="button" variant="secondary" size="sm" onClick={restoreColors}>
              Restaurar cores originais
            </Button>
          }
        />
        <CardBody className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <ColorField
              name="colorBrand"
              label="Cor principal"
              hint="Fios, links, botões e destaques. Hoje, o dourado."
              value={brand}
              onChange={setBrand}
              fallback={DEFAULT_COLORS.brand}
              error={errors.colorBrand}
            />
            <ColorField
              name="colorAccent"
              label="Cor de apoio"
              hint="Selos como “Lançamento”. Hoje, o violeta."
              value={accent}
              onChange={setAccent}
              fallback={DEFAULT_COLORS.accent}
              error={errors.colorAccent}
            />
            <ColorField
              name="colorPaper"
              label="Cor de fundo"
              hint="Fundo de todas as páginas. Hoje, o preto arroxeado."
              value={paper}
              onChange={setPaper}
              fallback={DEFAULT_COLORS.paper}
              error={errors.colorPaper}
            />
          </div>

          {lowContrast ? (
            <p role="status" className="flex items-start gap-2 rounded-md border border-warning/35 bg-warning-soft p-3 text-sm text-warning">
              <Icon name="alert" size={17} className="mt-0.5 shrink-0" />
              <span>
                A cor principal está difícil de ler sobre o fundo escolhido. Escolha uma cor mais
                clara, ou um fundo mais escuro, para o texto continuar legível.
              </span>
            </p>
          ) : null}

          <div>
            <p className="mb-2 text-sm font-medium text-ink">Prévia</p>
            <ThemePreview brand={brand} accent={accent} paper={paper} />
          </div>
        </CardBody>
      </Card>

      {/* ------------------------------------------------------------------ */}
      <Card id="contato" className="scroll-mt-24">
        <CardHeader
          title="Contato e redes sociais"
          description="Aparecem na página Contato e no rodapé. Só o que estiver preenchido é mostrado."
        />
        <CardBody className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              name="contactEmail"
              label="E-mail"
              maxLength={160}
              inputMode="email"
              autoComplete="off"
              defaultValue={settings.contact.email}
              placeholder="contato@minhabiblioteca.com.br"
              error={errors.contactEmail}
            />
            <TextField
              name="contactPhone"
              label="Telefone"
              maxLength={40}
              inputMode="tel"
              defaultValue={settings.contact.phone}
              placeholder="(27) 3333-3333"
              error={errors.contactPhone}
            />
            <TextField
              name="contactWhatsapp"
              label="WhatsApp"
              maxLength={40}
              inputMode="tel"
              defaultValue={settings.contact.whatsapp}
              placeholder="(27) 99999-9999"
              hint="Com DDD. O site cria o link de conversa sozinho."
              error={errors.contactWhatsapp}
            />
            <TextAreaField
              name="contactAddress"
              label="Endereço"
              rows={3}
              maxLength={300}
              defaultValue={settings.contact.address}
              error={errors.contactAddress}
            />
          </div>

          <div>
            <p className="text-sm font-medium text-ink">Redes sociais</p>
            <p className="mt-1 text-[0.8125rem] leading-snug text-muted">
              Cole o endereço completo do perfil, começando com https://
            </p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {SOCIAL_NETWORKS.map((network) => (
                <TextField
                  key={network.key}
                  name={`socialLinks.${network.key}`}
                  label={network.label}
                  maxLength={500}
                  inputMode="url"
                  autoComplete="off"
                  defaultValue={settings.socialLinks[network.key] ?? ''}
                  placeholder="https://"
                  error={errors[`socialLinks.${network.key}`]}
                />
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* ------------------------------------------------------------------ */}
      <Card id="rodape" className="scroll-mt-24">
        <CardHeader
          title="Rodapé"
          description="As páginas Sobre, Contato, Privacidade e Termos já aparecem sozinhas."
        />
        <CardBody className="space-y-6">
          <TextField
            name="footerText"
            label="Texto do rodapé"
            maxLength={300}
            defaultValue={settings.footerText}
            hint="Opcional. Uma frase curta abaixo do emblema."
            error={errors.footerText}
          />

          <div>
            <p className="mb-2 text-sm font-medium text-ink">Links extras</p>
            <LinksEditor
              name="footerLinks"
              initialLinks={settings.footerLinks}
              max={MAX_FOOTER_LINKS}
              errors={errors}
            />
          </div>
        </CardBody>
      </Card>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line-strong bg-paper/95 p-3 shadow-xl backdrop-blur">
        {state ? (
          <p
            role="status"
            className={cn('flex items-center gap-2 text-sm', state.ok ? 'text-success' : 'text-danger')}
          >
            <Icon name={state.ok ? 'check' : 'alert'} size={16} />
            {state.message ?? 'Configurações salvas.'}
          </p>
        ) : (
          <p className="hidden text-xs text-muted sm:block">
            As alterações só aparecem no site depois de salvar.
          </p>
        )}

        <div className="ml-auto flex flex-wrap justify-end gap-2">
          <ButtonLink href="/" variant="secondary" target="_blank" rel="noreferrer">
            <Icon name="external" size={16} /> Ver o site
          </ButtonLink>
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner size={16} /> : <Icon name="check" size={16} />}
            {pending ? 'Salvando...' : 'Salvar configurações'}
          </Button>
        </div>
      </div>
    </form>
  );
}
