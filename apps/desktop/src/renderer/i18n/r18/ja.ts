import type { TextosR18 } from './es';

export const r18Ja: TextosR18 = {
  sinInstalar: {
    ayuda:
      '必要になったときに追加できるものです。「最新版をインストール」はここでダウンロードして進行状況を表示し、「バージョンを選ぶ」は一覧に移動します。',
    ultima: '最新版をインストール',
    elegir: 'バージョンを選ぶ',
    buscando: '最新バージョンを探しています…',
    hecha: (v: string): string => `バージョン ${v} をインストールしました。`,
    sinHuella:
      '最近のバージョンには安全なハッシュ値がありません。一覧からバージョンを選んでください。',
  },
  remoto: {
    texto:
      'スマートフォンで通知を受け取り、WolfCore Dev を操作できます。ここでは各チャネルの接続状況がひと目で分かります。設定は「リモート操作」画面にあります。',
    telegram: 'チャットで通知と操作ができます。無料です。',
    whatsapp: '通知のみ。会社の Meta アカウントを使います。',
    waActivo: '通知を送信中',
    waApagado: '設定済み、通知はオフ',
    waSinConfigurar: '未設定',
    abrirWhatsapp: 'WhatsApp を開く',
  },
  edicion: {
    comparar: 'エディションを選ぶと、それぞれに含まれる機能を比べられます。',
    incluyeHome: 'Windows Home に含まれるもの',
    teniaHome: '以前の Windows Home で使えたもの',
    si: '含まれます',
    parte: '一部のみ',
    no: '含まれません',
    home: {
      bitlocker: '基本的なデバイスの暗号化のみで、対応しない PC もあります。',
      hyperv: 'Windows 標準の仮想マシンはありません。',
      sandbox: 'テスト用の使い捨て Windows はありません。',
      remoto: 'ほかの PC には接続できますが、この PC には接続できません。',
    },
  },
  temas: {
    ultimo: 'お気に入りは 1 件以上必要です',
    ayuda:
      '星を付けたテーマ（最大 5 件）が、「システムに合わせる」と一緒にテーマボタンに表示されます。',
    conteo: (n: number, max: number): string => `お気に入り: ${n}/${max}`,
  },
  aislado: {
    nombre: '仮想マシン',
    descripcion: 'お使いのシステムに影響を与えず、別のシステムで試すためのプログラムです。',
    intro:
      'Windows Sandbox は Windows にしかありません。この PC では仮想マシンで同じことができます。別のシステムでプログラムを試し、後で削除できます。',
    recomendado: 'おすすめ',
    web: '公式サイト',
    comando: 'インストールするには、このコマンドをターミナルに貼り付けてください。',
    programas: {
      cajas: 'Linux で最も簡単な選択肢です。システムのダウンロードとマシンの作成を自動で行います。',
      virtManager: 'QEMU と KVM のグラフィカルな管理ツールで、より細かく設定できます。',
      virtualbox: '無料。Linux、macOS、Windows で同じように使えます。',
      utm: '無料でシンプル。QEMU と Apple の仮想化を使います。',
      parallels: '有料。macOS とよく統合されています。',
      vmware: '無料。ダウンロードには Broadcom のアカウントが必要です。',
    },
  },
};
