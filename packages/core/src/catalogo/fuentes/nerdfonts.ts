import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Nerd Fonts (G1d). Solo los paquetes del release OFICIAL de `ryanoasis/nerd-fonts` en GitHub
 * (licencias libres, la de cada fuente más MIT), con la URL y el SHA-256 FIJADOS aquí.
 *
 * Las huellas salen del `SHA-256.txt` que el propio release publica (el mismo SHA-256 que el
 * `digest` de cada activo en GitHub): se leyeron de esa fuente oficial y se guardaron como
 * fixture (`test/fixtures/catalogo/nerdfonts-SHA-256.txt`); una prueba comprueba que cada huella
 * fijada coincide con la de ese archivo. NUNCA se calcula descargando ni se pide
 * `confirmarSinHuella`. Para subir de versión: leer el `SHA-256.txt` del release nuevo, actualizar
 * `VERSION_NERDFONTS`, las huellas y el fixture, y correr `nerdfonts-catalogo.test.ts`.
 *
 * Cada fuente es una «versión» del servicio `nerdfonts` con clave `<release>-<Id>` (3.5.1-FiraCode).
 * El paquete trae decenas de estilos; de él solo se instalan los de `prefijo` (Regular, Bold,
 * Italic y BoldItalic, las proporciones «NerdFont» y no las «Mono» ni «Propo»).
 *
 * Ronda de usuario: están TODAS las fuentes del release (72 zips; FontPatcher.zip no es una fuente).
 * Los digest de GitHub se guardaron en `test/fixtures/catalogo/nerdfonts-digests-v3.5.1.json` y una
 * prueba comprueba que cada huella fijada coincide con su digest y con el `SHA-256.txt`.
 */
export const RELEASE_NERDFONTS = 'https://github.com/ryanoasis/nerd-fonts/releases/download/';
export const VERSION_NERDFONTS = '3.5.1';

export interface FuenteNerd {
  /** Nombre del paquete (`<id>.zip`). */
  id: string;
  /** Nombre para mostrar. */
  nombre: string;
  /** Familia que ve Windows (`font-family` de la vista previa). */
  familia: string;
  /** Inicio del nombre de sus archivos: `<prefijo>-Regular.ttf`. */
  prefijo: string;
  /** Archivos .otf en vez de .ttf (algunas fuentes solo se publican así). */
  extension?: 'otf';
  /**
   * false: los nombres de sus archivos no se pudieron comprobar en el repositorio oficial (la carpeta
   * patched-fonts no trae los binarios de esa fuente). El prefijo es el que dicta su nombre y, si el
   * paquete trae otro, la instalación usa el que haya (ver `elegirEstilosNerd`).
   */
  verificada?: false;
  /** Tamaño del zip en bytes (de la API del release: el mismo activo que el digest). */
  bytes: number;
  /** SHA-256 del zip según el `SHA-256.txt` oficial de v3.5.1 (= `digest` del activo en GitHub). */
  sha256: string;
}

export const FUENTES_NERD: readonly FuenteNerd[] = [
  {
    id: 'FiraCode',
    nombre: 'Fira Code',
    familia: 'FiraCode Nerd Font',
    prefijo: 'FiraCodeNerdFont',
    bytes: 28602426,
    sha256: '239395baf60c89b2eaf4862b6b09db0ef95605cd3e8eef51c00345822a81a665',
  },
  {
    id: 'JetBrainsMono',
    nombre: 'JetBrains Mono',
    familia: 'JetBrainsMono Nerd Font',
    prefijo: 'JetBrainsMonoNerdFont',
    bytes: 133975870,
    sha256: 'fab782a66f7d3019da64f6572db9fc5d3a4bcb19f9fa13e2d8a62e3693d6396e',
  },
  {
    id: 'CascadiaCode',
    nombre: 'Cascadia Code',
    familia: 'CaskaydiaCove Nerd Font',
    prefijo: 'CaskaydiaCoveNerdFont',
    bytes: 56585471,
    sha256: '1298bf92698afa06185cf1d05e6ae05f2d8a1e8c3cb45ddf4c3035168ab342a1',
  },
  {
    id: 'Hack',
    nombre: 'Hack',
    familia: 'Hack Nerd Font',
    prefijo: 'HackNerdFont',
    bytes: 18694868,
    sha256: 'fa24da7de7cefe7766614d27762570b20453c852fc1d5b657111666df9a5e449',
  },
  {
    id: 'Meslo',
    nombre: 'Meslo LG M',
    familia: 'MesloLGM Nerd Font',
    prefijo: 'MesloLGMNerdFont',
    bytes: 116387026,
    sha256: 'fb104893ecd8f57e8afacbc0a7086b42657120448d056d6093c728a9afb8e237',
  },
  {
    id: 'SourceCodePro',
    nombre: 'Source Code Pro',
    familia: 'SauceCodePro Nerd Font',
    prefijo: 'SauceCodeProNerdFont',
    bytes: 57672638,
    sha256: 'e0000bc77cd77279840d8613e98727548f81f291a571be0be8699c8e3be36fd3',
  },
  {
    id: 'RobotoMono',
    nombre: 'Roboto Mono',
    familia: 'RobotoMono Nerd Font',
    prefijo: 'RobotoMonoNerdFont',
    bytes: 52709705,
    sha256: 'b5db570b0b2bf5a3a62911aeefd2c8df91a12dcb66261169e7353f984002d5b7',
  },
  {
    id: 'UbuntuMono',
    nombre: 'Ubuntu Mono',
    familia: 'UbuntuMono Nerd Font',
    prefijo: 'UbuntuMonoNerdFont',
    bytes: 16622660,
    sha256: 'e5eee9529ee538cf30cab268abc4e877e0a57142d10fbf170f715c4636a336d1',
  },
  {
    id: '0xProto',
    nombre: '0xProto',
    familia: '0xProto Nerd Font',
    prefijo: '0xProtoNerdFont',
    verificada: false,
    bytes: 12361708,
    sha256: '8951412356611266734e2e9904173d437b804af1ffce4fe1804feef4fe9c8c3b',
  },
  {
    id: 'AdwaitaMono',
    nombre: 'Adwaita Mono',
    familia: 'AdwaitaMono Nerd Font',
    prefijo: 'AdwaitaMonoNerdFont',
    verificada: false,
    bytes: 23305172,
    sha256: 'd8976269e3906654232ab17378bfd0262f7462ba578b56098fe47a32b8f763ce',
  },
  {
    id: 'Agave',
    nombre: 'Agave',
    familia: 'Agave Nerd Font',
    prefijo: 'AgaveNerdFont',
    bytes: 8901781,
    sha256: 'f53c8052bd117aded74055fedf41351f1cb61f0b26bccb8b901a170385170837',
  },
  {
    id: 'AnnotationMono',
    nombre: 'Annotation Mono',
    familia: 'AnnotationM Nerd Font',
    prefijo: 'AnnotationMNerdFont',
    verificada: false,
    bytes: 62992429,
    sha256: 'cde432bc5c30723f2431ac655964ad8e4c09877a5fcd176c4ddc38ed71c79ffd',
  },
  {
    id: 'AnonymousPro',
    nombre: 'Anonymous Pro',
    familia: 'AnonymicePro Nerd Font',
    prefijo: 'AnonymiceProNerdFont',
    bytes: 17601286,
    sha256: 'cccf1dec8c50995b1c38db1975708d8f0cb5f738b8d31d5965decdff97527716',
  },
  {
    id: 'Arimo',
    nombre: 'Arimo',
    familia: 'Arimo Nerd Font',
    prefijo: 'ArimoNerdFont',
    bytes: 13179452,
    sha256: '333d56a85fc66f691952417fefb06e04cf07558ed968b517fb91902656979e37',
  },
  {
    id: 'AtkinsonHyperlegibleMono',
    nombre: 'Atkinson Hyperlegible Mono',
    familia: 'AtkynsonMono Nerd Font',
    prefijo: 'AtkynsonMonoNerdFont',
    verificada: false,
    bytes: 35478410,
    sha256: 'e68f8183f4fc475c55d85a3be3260b24c6ffa423e4c4c0b4fa3ed2ff1f9bd69b',
  },
  {
    id: 'AurulentSansMono',
    nombre: 'Aurulent Sans Mono',
    familia: 'AurulentSansM Nerd Font',
    prefijo: 'AurulentSansMNerdFont',
    extension: 'otf',
    bytes: 4400974,
    sha256: 'b3ead5de214175e67827280455bd4d354e2731a022ea60fb933baf063ff79694',
  },
  {
    id: 'BigBlueTerminal',
    nombre: 'BigBlue Terminal',
    familia: 'BigBlueTermPlus Nerd Font',
    prefijo: 'BigBlueTermPlusNerdFont',
    bytes: 8052618,
    sha256: '2120240b167228c8a032236ca87eba62ee33e39e1715559027387cb0d53fea19',
  },
  {
    id: 'BitstreamVeraSansMono',
    nombre: 'Bitstream Vera Sans Mono',
    familia: 'BitstromWera Nerd Font',
    prefijo: 'BitstromWeraNerdFont',
    bytes: 17246159,
    sha256: 'ac8881393a262f53da48d9abe3c3a5aa86dffe581a556f94a09107532fdd62e1',
  },
  {
    id: 'CascadiaMono',
    nombre: 'Cascadia Mono',
    familia: 'CaskaydiaMono Nerd Font',
    prefijo: 'CaskaydiaMonoNerdFont',
    verificada: false,
    bytes: 56240080,
    sha256: 'de0cf0969685720f958788400cce5a065d6bb49ff1f865c964341a604b01cbd8',
  },
  {
    id: 'CodeNewRoman',
    nombre: 'Code New Roman',
    familia: 'CodeNewRoman Nerd Font',
    prefijo: 'CodeNewRomanNerdFont',
    extension: 'otf',
    bytes: 26055338,
    sha256: '878cb2e310cbc3b9b58d748e69280f141488c27806e86321657af2795d7207b4',
  },
  {
    id: 'ComicShannsMono',
    nombre: 'Comic Shanns Mono',
    familia: 'ComicShannsMono Nerd Font',
    prefijo: 'ComicShannsMonoNerdFont',
    extension: 'otf',
    bytes: 9168183,
    sha256: '3e746fc4393e1e6a72c2a311af6cc95ce66c3a39eb37216907ba28d7bf699bd2',
  },
  {
    id: 'CommitMono',
    nombre: 'Commit Mono',
    familia: 'CommitMono Nerd Font',
    prefijo: 'CommitMonoNerdFont',
    verificada: false,
    bytes: 18004299,
    sha256: '9f26650f142d69b33522b9b2c67e3f8ca21eafbde5e143d842dedbf2bb829bf5',
  },
  {
    id: 'Cousine',
    nombre: 'Cousine',
    familia: 'Cousine Nerd Font',
    prefijo: 'CousineNerdFont',
    bytes: 18821101,
    sha256: '860dbb1494a83b0ec2331b9683bfe65c4cc4f9916e74c98935c0247d734e82cd',
  },
  {
    id: 'D2Coding',
    nombre: 'D2Coding',
    familia: 'D2KodingLigature Nerd Font',
    prefijo: 'D2KodingLigatureNerdFont',
    verificada: false,
    bytes: 20845325,
    sha256: '8d1597b1537afdc8f2f7c75036a8224bc837e6c248062b80013a13258258541d',
  },
  {
    id: 'DaddyTimeMono',
    nombre: 'DaddyTimeMono',
    familia: 'DaddyTimeMono Nerd Font',
    prefijo: 'DaddyTimeMonoNerdFont',
    bytes: 4196489,
    sha256: '27916cd7a0c8452b131eefccdc78c1bebfc942f4628ed777e378bd46f77367b4',
  },
  {
    id: 'DejaVuSansMono',
    nombre: 'DejaVu Sans Mono',
    familia: 'DejaVuSansM Nerd Font',
    prefijo: 'DejaVuSansMNerdFont',
    bytes: 18963912,
    sha256: '45d26b54728e01a665de4a1899ec146c79ea0752f6a0b09e1335e49187d04652',
  },
  {
    id: 'DepartureMono',
    nombre: 'Departure Mono',
    familia: 'DepartureMono Nerd Font',
    prefijo: 'DepartureMonoNerdFont',
    verificada: false,
    bytes: 4059166,
    sha256: 'a49e33d74093541c26f48cfb94f3db7bcf9f4d6c975cb0de34dd3a25bb4e4993',
  },
  {
    id: 'DroidSansMono',
    nombre: 'Droid Sans Mono',
    familia: 'DroidSansM Nerd Font',
    prefijo: 'DroidSansMNerdFont',
    extension: 'otf',
    bytes: 4928857,
    sha256: 'e11ef953e84bfb85f9628383f4512675b0604c95d346b10c4d6f481dd47649cf',
  },
  {
    id: 'EnvyCodeR',
    nombre: 'Envy Code R',
    familia: 'EnvyCodeR Nerd Font',
    prefijo: 'EnvyCodeRNerdFont',
    bytes: 12920137,
    sha256: 'b0ba67c06d821871d557935c1f845d2572708dd0768aa1a05641a53c89f73b47',
  },
  {
    id: 'FantasqueSansMono',
    nombre: 'Fantasque Sans Mono',
    familia: 'FantasqueSansM Nerd Font',
    prefijo: 'FantasqueSansMNerdFont',
    bytes: 17890697,
    sha256: '083c543efbfbb1be47897c02c2285ad7f7b75bd74765fad38d8a04f9db45c6f4',
  },
  {
    id: 'FiraMono',
    nombre: 'Fira Mono',
    familia: 'FiraMono Nerd Font',
    prefijo: 'FiraMonoNerdFont',
    extension: 'otf',
    bytes: 13703948,
    sha256: '292f2f9160d76a6603a920d3813caa89233a9910d7eadf2832639ad1ddbf98b4',
  },
  {
    id: 'GeistMono',
    nombre: 'Geist Mono',
    familia: 'GeistMono Nerd Font',
    prefijo: 'GeistMonoNerdFont',
    verificada: false,
    bytes: 81686855,
    sha256: '4799a6c340f3993cea7f59c256c723afb3e70233471ea9042d92f153b87ef83e',
  },
  {
    id: 'Go-Mono',
    nombre: 'Go Mono',
    familia: 'GoMono Nerd Font',
    prefijo: 'GoMonoNerdFont',
    bytes: 17837542,
    sha256: '7b507440809cec7221aa455cf03a289cd8754c34f994ca1cf7a595e4d8cdc42a',
  },
  {
    id: 'Gohu',
    nombre: 'Gohu',
    familia: 'GohuFont14 Nerd Font',
    prefijo: 'GohuFont14NerdFont',
    bytes: 17171138,
    sha256: 'c7e22cdcb769f854b33add309c05eed136f724432d601ed85194028a148e11c1',
  },
  {
    id: 'GoogleSansCode',
    nombre: 'Google Sans Code',
    familia: 'GoogleSansCode Nerd Font',
    prefijo: 'GoogleSansCodeNerdFont',
    verificada: false,
    bytes: 52551209,
    sha256: 'b09b9a0410fe95d3720c48aa51bb34304af19a0a06cacefab042d2cc709e1a76',
  },
  {
    id: 'Hasklig',
    nombre: 'Hasklig',
    familia: 'Hasklug Nerd Font',
    prefijo: 'HasklugNerdFont',
    extension: 'otf',
    bytes: 64264227,
    sha256: '91189c708f2404f5f08c89daa4286e3c9bac12065880c4cd311573a70e11b2e4',
  },
  {
    id: 'HeavyData',
    nombre: 'Heavy Data',
    familia: 'HeavyData Nerd Font',
    prefijo: 'HeavyDataNerdFont',
    bytes: 2756692,
    sha256: 'd8a15e63ebc3aa433fe4d11dfae10e06bd53060e2d9dec0f25043c0ee4507907',
  },
  {
    id: 'Hermit',
    nombre: 'Hermit',
    familia: 'Hurmit Nerd Font',
    prefijo: 'HurmitNerdFont',
    extension: 'otf',
    bytes: 26518135,
    sha256: 'fd78d27e2a4f1b92182ae56d2a6833028bc1314f629d773790516c7489602f3e',
  },
  {
    id: 'iA-Writer',
    nombre: 'iA Writer',
    familia: 'iMWritingMono Nerd Font',
    prefijo: 'iMWritingMonoNerdFont',
    bytes: 37334792,
    sha256: 'f2b0e17f138b8d827c0dcd0fc58988bfc6f60bab8217fee5679c4840eed5cb2a',
  },
  {
    id: '3270',
    nombre: 'IBM 3270',
    familia: '3270 Nerd Font',
    prefijo: '3270NerdFont',
    bytes: 13986937,
    sha256: '6edb49851fbcc34326188529f36735913df40ab79784e00ab89db3aaa2e6ecbd',
  },
  {
    id: 'IBMPlexMono',
    nombre: 'IBM Plex Mono',
    familia: 'BlexMono Nerd Font',
    prefijo: 'BlexMonoNerdFont',
    bytes: 64854247,
    sha256: '0d79b601877b33804cb633f466dea9527b5cd1df812f74d95e2d7417a0b1adf4',
  },
  {
    id: 'Inconsolata',
    nombre: 'Inconsolata',
    familia: 'Inconsolata Nerd Font',
    prefijo: 'InconsolataNerdFont',
    bytes: 8032515,
    sha256: 'de7bf85382dad8c239696b7ccddd3e69c5a79b77c6d18c6abe9d6676d28a8764',
  },
  {
    id: 'InconsolataLGC',
    nombre: 'Inconsolata LGC',
    familia: 'InconsolataLGC Nerd Font',
    prefijo: 'InconsolataLGCNerdFont',
    bytes: 16903838,
    sha256: '5280db97e435288d4665f9a6ea556e1b684794caed248ba613e306734c95c998',
  },
  {
    id: 'InconsolataGo',
    nombre: 'InconsolataGo',
    familia: 'InconsolataGo Nerd Font',
    prefijo: 'InconsolataGoNerdFont',
    bytes: 8305501,
    sha256: 'b98fc44aeb641b5d6272933d49144d9c6ddc9d37ef74273e5536851cff4112b2',
  },
  {
    id: 'IntelOneMono',
    nombre: 'Intel One Mono',
    familia: 'IntoneMono Nerd Font',
    prefijo: 'IntoneMonoNerdFont',
    verificada: false,
    bytes: 32279622,
    sha256: '72258950f9338c41eb640db9d6f4117026b95c47afdf87a96baaf106b7904b41',
  },
  {
    id: 'Iosevka',
    nombre: 'Iosevka',
    familia: 'Iosevka Nerd Font',
    prefijo: 'IosevkaNerdFont',
    bytes: 402877097,
    sha256: '0512c8561fdcfed03c5cae130d1c01f279cfad19467337f9eab98a2b730ecc50',
  },
  {
    id: 'IosevkaTerm',
    nombre: 'Iosevka Term',
    familia: 'IosevkaTerm Nerd Font',
    prefijo: 'IosevkaTermNerdFont',
    bytes: 402313686,
    sha256: 'b0dfd98968b7c7743080431257bfd082c5ef7dd4d1c674d3ce16bc5520c10cdc',
  },
  {
    id: 'IosevkaTermSlab',
    nombre: 'Iosevka Term Slab',
    familia: 'IosevkaTermSlab Nerd Font',
    prefijo: 'IosevkaTermSlabNerdFont',
    verificada: false,
    bytes: 226260948,
    sha256: '79e3e99e5f18e5e99ead7b305c9ac2cc40df1c3ae68495d518d6ca56b2732b03',
  },
  {
    id: 'Lekton',
    nombre: 'Lekton',
    familia: 'Lekton Nerd Font',
    prefijo: 'LektonNerdFont',
    bytes: 11859142,
    sha256: 'a128829f826f8692997943c1a19ab2db4a7d2aafcd3d05775990fcf2a89c70ac',
  },
  {
    id: 'LiberationMono',
    nombre: 'Liberation Mono',
    familia: 'LiterationMono Nerd Font',
    prefijo: 'LiterationMonoNerdFont',
    bytes: 44154573,
    sha256: 'ac948e1d68061cbf249ee20a42d5ee0140ca191935ac4b01cc1aa786752a76ee',
  },
  {
    id: 'Lilex',
    nombre: 'Lilex',
    familia: 'Lilex Nerd Font',
    prefijo: 'LilexNerdFont',
    bytes: 41452475,
    sha256: '07645c3a839fa8f74e8555c6c1c45187bf27d49fb27410992715f124311609e4',
  },
  {
    id: 'MPlus',
    nombre: 'M+ (MPlus)',
    familia: 'M+1Code Nerd Font',
    prefijo: 'M+1CodeNerdFont',
    bytes: 188487271,
    sha256: 'c0efad350173d02c439c8c384dbb18206dcfca4049c260a1e13879feb6ea4981',
  },
  {
    id: 'MartianMono',
    nombre: 'MartianMono',
    familia: 'MartianMono Nerd Font',
    prefijo: 'MartianMonoNerdFont',
    verificada: false,
    bytes: 24323140,
    sha256: 'bf873eaa04794d003961bfc0a1629d93207a5cb7abb5d7486e28ed6f316c5afe',
  },
  {
    id: 'Monaspace',
    nombre: 'Monaspace',
    familia: 'Monaspice Nerd Font',
    prefijo: 'MonaspiceNerdFont',
    verificada: false,
    bytes: 273954679,
    sha256: 'e6bd761230ce8ea44c9b5f7fbf12b0bf18754425b11a09c77ee873c151eb0d9a',
  },
  {
    id: 'Monofur',
    nombre: 'Monofur',
    familia: 'Monofur Nerd Font',
    prefijo: 'MonofurNerdFont',
    bytes: 13750231,
    sha256: '96bbaef53e69dcd3286d3226336531322f2ae07095a4f866b515fb2620d7d282',
  },
  {
    id: 'Monoid',
    nombre: 'Monoid',
    familia: 'Monoid Nerd Font',
    prefijo: 'MonoidNerdFont',
    bytes: 16798088,
    sha256: '32fc636878631c51bd8bf277a56b691466f43164f006409886d45e7ff425dc20',
  },
  {
    id: 'Mononoki',
    nombre: 'Mononoki',
    familia: 'Mononoki Nerd Font',
    prefijo: 'MononokiNerdFont',
    bytes: 16045527,
    sha256: '6f091b7380eb6e22999d36d758a4c9495d16ae694284f8f718182b7b15ce1874',
  },
  {
    id: 'Noto',
    nombre: 'Noto',
    familia: 'NotoSansM Nerd Font',
    prefijo: 'NotoSansMNerdFont',
    bytes: 620005730,
    sha256: '3258ff3163691cf089cf4c0e4140ec7d564eeb918a7e67786145e94ed124e1e8',
  },
  {
    id: 'OpenDyslexic',
    nombre: 'OpenDyslexic',
    familia: 'OpenDyslexicM Nerd Font',
    prefijo: 'OpenDyslexicMNerdFont',
    extension: 'otf',
    bytes: 28061817,
    sha256: '3b03b18b5c2436490d4f4df0d51f74cb0416ee74ddb189e3b698fd8b70807697',
  },
  {
    id: 'Overpass',
    nombre: 'Overpass',
    familia: 'OverpassM Nerd Font',
    prefijo: 'OverpassMNerdFont',
    extension: 'otf',
    bytes: 65103540,
    sha256: 'dd9abcbe80c68f51b6374bbbdb711be3b8f6eb7e2bfb9667c7ec7e5dbdcc8452',
  },
  {
    id: 'ProFont',
    nombre: 'ProFont',
    familia: 'ProFontIIx Nerd Font',
    prefijo: 'ProFontIIxNerdFont',
    bytes: 7960526,
    sha256: 'f32ffa773c067ae88e8d6c09b2a6fca52a3d343d160d4dd1070ff05fddc2aedb',
  },
  {
    id: 'ProggyClean',
    nombre: 'ProggyClean',
    familia: 'ProggyClean Nerd Font',
    prefijo: 'ProggyCleanNerdFont',
    bytes: 13242123,
    sha256: '156ba5da70c88ddab0151695f0d656f017a74d6663e7f54fda00c421618e2eb2',
  },
  {
    id: 'Recursive',
    nombre: 'Recursive Mono',
    familia: 'RecMono Nerd Font',
    prefijo: 'RecMonoNerdFont',
    verificada: false,
    bytes: 70043001,
    sha256: '173f7231483b031adbebc540cf1a9aafa255a303d5cdef454ba75287c077245f',
  },
  {
    id: 'ShareTechMono',
    nombre: 'Share Tech Mono',
    familia: 'ShureTechMono Nerd Font',
    prefijo: 'ShureTechMonoNerdFont',
    bytes: 3920793,
    sha256: '463b55fc7a2a8c7d14ba18b269a9a1b5e160ff2135ebf519baf8f5d571e986da',
  },
  {
    id: 'SpaceMono',
    nombre: 'Space Mono',
    familia: 'SpaceMono Nerd Font',
    prefijo: 'SpaceMonoNerdFont',
    bytes: 16091707,
    sha256: '975ad5965fadf3c82c34e93d7d9ae139534d1f6ec38b388e7b36e6e6414901e3',
  },
  {
    id: 'NerdFontsSymbolsOnly',
    nombre: 'Symbols Only',
    familia: 'Symbols Nerd Font',
    prefijo: 'SymbolsNerdFont',
    bytes: 3055824,
    sha256: 'fdca3682534f6f65e1ccb2345b0362ccf67d9b8eca7c8025330946e93e2473bc',
  },
  {
    id: 'Terminus',
    nombre: 'Terminus',
    familia: 'Terminess Nerd Font',
    prefijo: 'TerminessNerdFont',
    bytes: 16894405,
    sha256: 'aa0df95c74be3732d5f75d01e973be3975ced6138e6e2144ce343973dd439cbb',
  },
  {
    id: 'Tinos',
    nombre: 'Tinos',
    familia: 'Tinos Nerd Font',
    prefijo: 'TinosNerdFont',
    bytes: 12747677,
    sha256: '9e418ce58a110a2915549981a5a4b86b830e12d44d597b2fe3cab9c93c2402de',
  },
  {
    id: 'Ubuntu',
    nombre: 'Ubuntu',
    familia: 'Ubuntu Nerd Font',
    prefijo: 'UbuntuNerdFont',
    bytes: 25435869,
    sha256: '57ee0d7b5e41853e8dabecf7b99129b250cea0b2e324dbcf4b4e088848ab221e',
  },
  {
    id: 'UbuntuSans',
    nombre: 'Ubuntu Sans',
    familia: 'UbuntuSans Nerd Font',
    prefijo: 'UbuntuSansNerdFont',
    verificada: false,
    bytes: 55976725,
    sha256: '2e7dc2d1e116d1f4fd9d2fc65071f5c6c5c95af0c1484379b06581161466ae0b',
  },
  {
    id: 'VictorMono',
    nombre: 'Victor Mono',
    familia: 'VictorMono Nerd Font',
    prefijo: 'VictorMonoNerdFont',
    bytes: 90000697,
    sha256: '81cf501f80581bc2e73f70264441cf96980736a4bbb07c090996af6ab8f19013',
  },
  {
    id: 'ZedMono',
    nombre: 'Zed Mono',
    familia: 'ZedMono Nerd Font',
    prefijo: 'ZedMonoNerdFont',
    verificada: false,
    bytes: 279013859,
    sha256: 'f7b7dacca1d3b4d0548ce5fe0f97ff926b96f5af9944224cea8e6f0e36bfcf96',
  },
];

/** Estilos de cada fuente que se instalan (los que existan en el paquete). */
export const ESTILOS_NERD = ['Regular', 'Bold', 'Italic', 'BoldItalic'] as const;

export const claveNerd = (id: string): string => `${VERSION_NERDFONTS}-${id}`;

/** Huella de `activo` en un `SHA-256.txt` («<sha256>  <archivo>» por línea); null si no está. */
export function huellaOficialNerd(sumas: string, activo: string): string | null {
  for (const linea of sumas.split(/\r?\n/)) {
    const m = /^([0-9a-fA-F]{64})\s+\*?(\S+)\s*$/.exec(linea);
    if (m && m[2] === activo) return m[1]!.toLowerCase();
  }
  return null;
}

export const fuenteNerdFonts: FuenteVersiones = {
  servicio: 'nerdfonts',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    return FUENTES_NERD.map((f): VersionDisponible => {
      const clave = claveNerd(f.id);
      return {
        servicio: 'nerdfonts',
        version: clave,
        rama: VERSION_NERDFONTS.split('.').slice(0, 2).join('.'),
        url: `${RELEASE_NERDFONTS}v${VERSION_NERDFONTS}/${f.id}.zip`,
        sha256: f.sha256,
        huella: { algoritmo: 'sha256', valor: f.sha256 },
        formato: 'zip',
        // El archivo que confirma que el paquete se extrajo bien.
        ejecutable:
          f.verificada === false ? 'README.md' : `${f.prefijo}-Regular.${f.extension ?? 'ttf'}`,
        soporte: 'actual',
        finSoporte: null,
        origen: 'fija',
      };
    });
  },
};
