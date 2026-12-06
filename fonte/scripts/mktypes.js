const fs=require('fs'),path=require('path');
const L='node_modules/typescript/lib/';
const out={};
function lib(n){const f='lib.'+n+'.d.ts';if(out['/lib/'+f])return;const s=fs.readFileSync(L+f,'utf8');out['/lib/'+f]=s;for(const m of s.matchAll(/\/\/\/ <reference lib="([^"]+)"/g))lib(m[1]);}
['esnext','dom','dom.iterable','dom.asynciterable'].forEach(lib);
const rd=p=>fs.readFileSync(p,'utf8');
out['/node_modules/@types/react/index.d.ts']=rd('node_modules/@types/react/index.d.ts');
out['/node_modules/@types/react/global.d.ts']=rd('node_modules/@types/react/global.d.ts');
out['/node_modules/@types/react/jsx-runtime.d.ts']=rd('node_modules/@types/react/jsx-runtime.d.ts');
out['/node_modules/@types/react/jsx-dev-runtime.d.ts']=rd('node_modules/@types/react/jsx-dev-runtime.d.ts');
out['/node_modules/@types/react-dom/index.d.ts']=rd('node_modules/@types/react-dom/index.d.ts');
out['/node_modules/@types/react-dom/client.d.ts']=rd('node_modules/@types/react-dom/client.d.ts');
out['/node_modules/@types/react-dom/package.json']=rd('node_modules/@types/react-dom/package.json');
out['/node_modules/csstype/index.d.ts']=rd('node_modules/csstype/index.d.ts');
const L2=require('lucide-react');
const names=Object.keys(L2).filter(k=>/^[A-Z]/.test(k)&&k!=='Icon'&&!k.startsWith('Lucide'));
out['/node_modules/lucide-react/index.d.ts']=`import * as React from 'react';
export interface LucideProps extends Omit<React.SVGProps<SVGSVGElement>, 'ref'> { size?: string | number; absoluteStrokeWidth?: boolean; }
export type LucideIcon = React.ForwardRefExoticComponent<LucideProps & React.RefAttributes<SVGSVGElement>>;
${names.map(n=>`export declare const ${n}: LucideIcon;`).join('\n')}
`;
out['/node_modules/next/link.d.ts']=`import * as React from 'react';
type Url = string | { pathname?: string; query?: Record<string, string | number> };
export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> { href: Url; replace?: boolean; scroll?: boolean; prefetch?: boolean | null; children?: React.ReactNode; }
declare const Link: React.ForwardRefExoticComponent<LinkProps & React.RefAttributes<HTMLAnchorElement>>;
export default Link;`;
out['/node_modules/next/image.d.ts']=`import * as React from 'react';
export interface StaticImageData { src: string; width: number; height: number; blurDataURL?: string }
export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> { src: string | StaticImageData; alt: string; width?: number | \`\${number}\`; height?: number | \`\${number}\`; fill?: boolean; sizes?: string; quality?: number; preload?: boolean; /** @deprecated use preload */ priority?: boolean; placeholder?: 'blur' | 'empty'; blurDataURL?: string; unoptimized?: boolean; }
declare const Image: React.ForwardRefExoticComponent<ImageProps & React.RefAttributes<HTMLImageElement>>;
export default Image;`;
out['/node_modules/next/navigation.d.ts']=`export declare function useRouter(): { push(href: string): void; replace(href: string): void; back(): void; refresh(): void };
export declare function usePathname(): string;
export declare function useParams<T extends Record<string, string> = Record<string, string>>(): T;
export declare function useSearchParams(): URLSearchParams;
export declare function notFound(): never;
export declare function redirect(href: string): never;
export declare function permanentRedirect(href: string): never;`;
out['/node_modules/next/cache.d.ts']=`export declare function cacheTag(...tags: string[]): void;
export declare function cacheLife(perfil: 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'max' | 'default' | { stale?: number; revalidate?: number; expire?: number }): void;
export declare function revalidateTag(tag: string, perfil: 'max' | 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'default' | { expire?: number }): void;
export declare function updateTag(tag: string): void;
export declare function revalidatePath(caminho: string, tipo?: 'page' | 'layout'): void;
export declare function refresh(): void;`;
out['/node_modules/next/headers.d.ts']=`export interface CookieOpcoes { httpOnly?: boolean; secure?: boolean; sameSite?: boolean | 'lax' | 'strict' | 'none'; path?: string; domain?: string; maxAge?: number; expires?: Date | number; priority?: 'low' | 'medium' | 'high'; partitioned?: boolean; encode?: (valor: string) => string }
export interface Cookies { get(nome: string): { name: string; value: string } | undefined; getAll(): { name: string; value: string }[]; has(nome: string): boolean; set(nome: string, valor: string, opcoes?: CookieOpcoes): Cookies; delete(nome: string): Cookies; toString(): string }
export declare function cookies(): Promise<Cookies>;
export declare function headers(): Promise<Headers>;
export declare function draftMode(): Promise<{ isEnabled: boolean }>;`;
out['/node_modules/next/server.d.ts']=`import type { CookieOpcoes } from 'next/headers';
interface CookiesResposta { set(nome: string, valor: string, opcoes?: CookieOpcoes): void; delete(nome: string): void; get(nome: string): { name: string; value: string } | undefined; getAll(): { name: string; value: string }[] }
export declare class NextRequest extends Request { readonly nextUrl: URL; readonly cookies: { get(nome: string): { name: string; value: string } | undefined; getAll(): { name: string; value: string }[]; has(nome: string): boolean; set(nome: string, valor: string): void; delete(nome: string): void } }
export declare class NextResponse<T = unknown> extends Response {
  readonly cookies: CookiesResposta;
  static json<T>(dados: T, init?: ResponseInit): NextResponse<T>;
  static redirect(url: string | URL, status?: number | ResponseInit): NextResponse;
  static next(init?: ResponseInit & { request?: { headers?: Headers } }): NextResponse;
  static rewrite(url: string | URL, init?: ResponseInit): NextResponse;
}
export declare function after(tarefa: () => void | Promise<void>): void;
export declare function connection(): Promise<void>;`;
out['/node_modules/server-only/index.d.ts']=`export {};`;
out['/node_modules/client-only/index.d.ts']=`export {};`;
out['/node_modules/next/index.d.ts']=`export interface Metadata { title?: string | { default: string; template?: string }; description?: string; metadataBase?: URL; applicationName?: string; keywords?: string[]; authors?: { name: string; url?: string }[]; robots?: { index?: boolean; follow?: boolean } | string; openGraph?: { title?: string; description?: string; url?: string; siteName?: string; locale?: string; type?: 'website' | 'article'; images?: string[] | { url: string; width?: number; height?: number; alt?: string }[] }; icons?: { icon?: string; apple?: string } | string; alternates?: { canonical?: string } }
export interface Viewport { themeColor?: string; width?: string; initialScale?: number }
type Freq = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
type RegraRobo = { userAgent?: string | string[]; allow?: string | string[]; disallow?: string | string[]; crawlDelay?: number };
export declare namespace MetadataRoute {
  type Robots = { rules: RegraRobo | RegraRobo[]; sitemap?: string | string[]; host?: string };
  type Sitemap = { url: string; lastModified?: string | Date; changeFrequency?: Freq; priority?: number }[];
  type Manifest = { name?: string; short_name?: string; description?: string; start_url?: string; display?: 'standalone' | 'browser' | 'fullscreen' | 'minimal-ui'; background_color?: string; theme_color?: string; icons?: { src: string; sizes?: string; type?: string }[] };
}
type Regra = { source: string; destination: string };
export interface NextConfig {
  cacheComponents?: boolean;
  reactCompiler?: boolean;
  typedRoutes?: boolean;
  images?: { remotePatterns?: ({ protocol?: 'http' | 'https'; hostname: string; port?: string; pathname?: string; search?: string } | URL)[]; localPatterns?: { pathname?: string; search?: string }[]; dangerouslyAllowLocalIP?: boolean; dangerouslyAllowSVG?: boolean; unoptimized?: boolean; qualities?: number[]; formats?: ('image/avif' | 'image/webp')[] };
  redirects?: () => Promise<(Regra & { permanent: boolean })[]>;
  rewrites?: () => Promise<Regra[] | { beforeFiles?: Regra[]; afterFiles?: Regra[]; fallback?: Regra[] }>;
  headers?: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]>;
  experimental?: Record<string, unknown>;
}`;
out['/node_modules/next/font/local.d.ts']=`export default function localFont(o: { src: string | { path: string; weight?: string; style?: string }[]; variable?: string; display?: string; weight?: string }): { className: string; variable: string; style: { fontFamily: string } };`;
out['/node_modules/next/dynamic.d.ts']=`import * as React from 'react';
type Carregador<P> = () => Promise<React.ComponentType<P> | { default: React.ComponentType<P> }>;
export default function dynamic<P = {}>(carregar: Carregador<P>, opcoes?: { loading?: React.ComponentType<{ isLoading?: boolean; error?: Error | null }>; ssr?: boolean }): React.ComponentType<P>;`;
out['/node_modules/next/font/google.d.ts']=`type F = (o?: { subsets?: string[]; weight?: string | string[]; variable?: string; display?: string }) => { className: string; variable: string; style: { fontFamily: string } };
export declare const Geist: F; export declare const Geist_Mono: F; export declare const Inter: F; export declare const Roboto: F; export declare const Poppins: F; export declare const Montserrat: F; export declare const Open_Sans: F; export declare const Lato: F; export declare const Nunito: F; export declare const Source_Sans_3: F; export declare const JetBrains_Mono: F; export declare const Fira_Code: F; export declare const Merriweather: F;`;
out['/node_modules/next/types.d.ts']=`declare module '*.css';
declare module '*.svg' { const imagem: import('next/image').StaticImageData; export default imagem; }
declare module '*.png' { const imagem: import('next/image').StaticImageData; export default imagem; }
declare module '*.jpg' { const imagem: import('next/image').StaticImageData; export default imagem; }
type SegsDe<R extends string> = R extends \`\${infer A}/\${infer B}\` ? SegsDe<A> | SegsDe<B> : R;
type ParamsDe<R extends string> = string extends R ? Record<string, string> : { [K in SegsDe<R> as K extends \`[[...\${infer N}]]\` ? N : K extends \`[...\${infer N}]\` ? N : K extends \`[\${infer N}]\` ? N : never]: K extends \`[...\${string}]\` | \`[[...\${string}]]\` ? string[] : string };
type PageProps<R extends string = string> = { params: Promise<ParamsDe<R>>; searchParams: Promise<Record<string, string | string[] | undefined>> };
declare var process: { env: { NODE_ENV: 'development' | 'production' | 'test'; [chave: string]: string | undefined } };
type LayoutProps<R extends string = string> = { children: React.ReactNode; params: Promise<ParamsDe<R>> };
type RouteContext<R extends string = string> = { params: Promise<ParamsDe<R>> };`;

out['/node_modules/vitest/index.d.ts']=`type Fn = () => unknown | Promise<unknown>;
interface Matchers<R = void> {
  toBe(e: unknown): R; toEqual(e: unknown): R; toStrictEqual(e: unknown): R; toMatchObject(e: object): R;
  toBeCloseTo(e: number, casas?: number): R; toBeTruthy(): R; toBeFalsy(): R; toBeNull(): R; toBeUndefined(): R; toBeDefined(): R; toBeNaN(): R;
  toContain(e: unknown): R; toHaveLength(n: number): R; toMatch(e: string | RegExp): R;
  toBeGreaterThan(n: number): R; toBeGreaterThanOrEqual(n: number): R; toBeLessThan(n: number): R; toBeLessThanOrEqual(n: number): R;
  toBeInstanceOf(c: unknown): R; toThrow(e?: string | RegExp | (new (...a: any[]) => Error)): R;
  toHaveBeenCalled(): R; toHaveBeenCalledTimes(n: number): R; toHaveBeenCalledWith(...a: unknown[]): R;
}
interface Assertion extends Matchers { not: Matchers; resolves: Matchers<Promise<void>>; rejects: Matchers<Promise<void>> }
export interface Mock<T extends (...a: any[]) => any = (...a: any[]) => any> {
  (...a: Parameters<T>): ReturnType<T>;
  mock: { calls: Parameters<T>[]; results: { type: string; value: ReturnType<T> }[] };
  mockImplementation(f: T): Mock<T>; mockReturnValue(v: ReturnType<T>): Mock<T>;
  mockResolvedValue(v: Awaited<ReturnType<T>>): Mock<T>; mockRejectedValue(v: unknown): Mock<T>; mockClear(): Mock<T>;
}
interface TestFn { (nome: string, fn: Fn): void; each<T>(tabela: readonly T[]): (nome: string, fn: (...a: T extends readonly unknown[] ? T : [T]) => unknown) => void; skip(nome: string, fn?: Fn): void; todo(nome: string): void; only(nome: string, fn: Fn): void }
export declare const test: TestFn;
export declare const it: TestFn;
export declare function describe(nome: string, fn: () => void): void;
export declare function expect(valor: unknown): Assertion;
export declare function beforeEach(fn: Fn): void;
export declare function afterEach(fn: Fn): void;
export declare function beforeAll(fn: Fn): void;
export declare function afterAll(fn: Fn): void;
export declare const vi: { fn<T extends (...a: any[]) => any = (...a: any[]) => any>(impl?: T): Mock<T>; spyOn(o: object, k: string): Mock; mock(caminho: string, fabrica?: () => unknown): void; clearAllMocks(): void; restoreAllMocks(): void };`;
out['/node_modules/vitest/config.d.ts']=`export declare function defineConfig(c: Record<string, unknown>): Record<string, unknown>;`;
out['/node_modules/@playwright/test/index.d.ts']=`type Texto = string | RegExp;
export interface Locator {
  click(): Promise<void>; fill(v: string): Promise<void>; selectOption(v: string | { value: string }): Promise<void>; check(): Promise<void>; press(tecla: string): Promise<void>;
  setInputFiles(a: { name: string; mimeType: string; buffer: unknown } | { name: string; mimeType: string; buffer: unknown }[]): Promise<void>;
  textContent(): Promise<string | null>; inputValue(): Promise<string>; isVisible(): Promise<boolean>; count(): Promise<number>; allTextContents(): Promise<string[]>;
  first(): Locator; last(): Locator; nth(i: number): Locator; filter(o: { hasText: Texto }): Locator;
  getByRole(papel: string, o?: { name?: Texto; exact?: boolean }): Locator; getByText(t: Texto, o?: { exact?: boolean }): Locator; locator(css: string): Locator;
}
export interface Page {
  goto(url: string): Promise<void>; url(): string; waitForURL(u: Texto): Promise<void>;
  getByRole(papel: string, o?: { name?: Texto; exact?: boolean }): Locator; getByText(t: Texto, o?: { exact?: boolean }): Locator;
  getByLabel(t: Texto, o?: { exact?: boolean }): Locator; getByPlaceholder(t: Texto): Locator; getByTestId(id: string): Locator; locator(css: string): Locator;
  context(): { clearCookies(): Promise<void> };
}
interface LocatorAssert { toBeVisible(): Promise<void>; toHaveCount(n: number): Promise<void>; toHaveText(t: Texto): Promise<void>; toContainText(t: Texto): Promise<void>; toHaveValue(v: string): Promise<void>; toBeChecked(): Promise<void>; toBeDisabled(): Promise<void>; toBeEnabled(): Promise<void> }
interface PageAssert { toHaveURL(u: Texto): Promise<void>; toHaveTitle(t: Texto): Promise<void> }
type Corpo = (args: { page: Page }) => Promise<void> | void;
export declare const test: { (nome: string, fn: Corpo): void; describe(nome: string, fn: () => void): void; beforeEach(fn: Corpo): void; afterEach(fn: Corpo): void; skip(nome: string, fn?: Corpo): void };
export declare function expect(l: Locator): LocatorAssert & { not: LocatorAssert };
export declare function expect(p: Page): PageAssert & { not: PageAssert };
export declare function expect(v: unknown): any;
export declare function defineConfig(c: Record<string, unknown>): Record<string, unknown>;
export declare const devices: Record<string, Record<string, unknown>>;`;
out['/node_modules/recharts/index.d.ts']=`import * as React from 'react';
type P = Record<string, any> & { children?: React.ReactNode };
export declare const ResponsiveContainer: React.FC<{ width?: number | string; height?: number | string; minHeight?: number; aspect?: number; children?: React.ReactNode }>;
export declare const BarChart: React.FC<P>; export declare const LineChart: React.FC<P>; export declare const AreaChart: React.FC<P>;
export declare const PieChart: React.FC<P>; export declare const ComposedChart: React.FC<P>; export declare const RadarChart: React.FC<P>; export declare const ScatterChart: React.FC<P>;
export declare const Bar: React.FC<P>; export declare const Line: React.FC<P>; export declare const Area: React.FC<P>; export declare const Pie: React.FC<P>; export declare const Cell: React.FC<P>;
export declare const Radar: React.FC<P>; export declare const Scatter: React.FC<P>; export declare const PolarGrid: React.FC<P>; export declare const PolarAngleAxis: React.FC<P>;
export declare const XAxis: React.FC<P>; export declare const YAxis: React.FC<P>; export declare const CartesianGrid: React.FC<P>; export declare const Tooltip: React.FC<P>;
export declare const Legend: React.FC<P>; export declare const ReferenceLine: React.FC<P>; export declare const LabelList: React.FC<P>; export declare const Label: React.FC<P>;`;
function walk(dir, filtro){ for (const f of fs.readdirSync(dir)) { const c = path.join(dir, f); const st = fs.statSync(c); if (st.isDirectory()) { if (f !== 'src' && f !== 'node_modules') walk(c, filtro); } else if (filtro(c)) out['/' + c] = fs.readFileSync(c, 'utf8'); } }
walk('node_modules/react-hook-form', c => /\.d\.ts$/.test(c) || /react-hook-form\/package\.json$/.test(c));
walk('node_modules/zod', c => /\.d\.cts$/.test(c) || /package\.json$/.test(c));
walk('node_modules/@hookform/resolvers', c => (/resolvers\/(dist|zod\/dist)\/[^/]+\.d\.ts$/.test(c)) || /resolvers\/(zod\/)?package\.json$/.test(c));
walk('node_modules/axios', c => /axios\/index\.d\.ts$/.test(c) || /axios\/package\.json$/.test(c));
walk('node_modules/@tanstack/react-query', c => /build\/modern\/.*\.d\.ts$/.test(c) || /react-query\/package\.json$/.test(c));
for (const pk of ['supabase-js','ssr','postgrest-js','auth-js','realtime-js','storage-js','functions-js','phoenix']) walk('node_modules/@supabase/' + pk, c => /\.d\.(ts|mts|cts)$/.test(c) || new RegExp('@supabase/' + pk + '/package\\.json$').test(c));
walk('node_modules/zustand', c => /\.d\.(ts|mts)$/.test(c) || /zustand\/package\.json$/.test(c));
walk('node_modules/clsx', c => /\.d\.(ts|mts)$/.test(c) || /clsx\/package\.json$/.test(c));
walk('node_modules/tailwind-merge', c => /dist\/types\.d\.ts$/.test(c) || /tailwind-merge\/package\.json$/.test(c));
walk('node_modules/class-variance-authority', c => /\.d\.ts$/.test(c) || /class-variance-authority\/package\.json$/.test(c));
walk('node_modules/next-themes', c => /\.d\.(ts|mts)$/.test(c) || /next-themes\/package\.json$/.test(c));
for (const pk of fs.readdirSync('node_modules/@radix-ui')) walk('node_modules/@radix-ui/' + pk, c => /dist\/index\.d\.m?ts$/.test(c) || new RegExp(pk + '/package\\.json$').test(c));
walk('node_modules/cookie', c => /\.d\.ts$/.test(c) || /cookie\/package\.json$/.test(c));
walk('node_modules/@tanstack/query-core', c => /build\/modern\/.*\.d\.ts$/.test(c) || /query-core\/package\.json$/.test(c));
fs.writeFileSync('out/play/types.json',JSON.stringify(out));
console.log(Object.keys(out).length, (JSON.stringify(out).length/1e6).toFixed(2)+'MB', names.length);
