## 開発ルール

作業を始める前に、https://raw.githubusercontent.com/philtzjp/startingpoint/main/START.md を curl で取得して全文を読み、書かれている手順に従ってください。

`vp` コマンドがなければ、[Vite+](https://viteplus.dev/) を入れてください。

スキルは `vp install` のたびに入り直します。入れるスキルは `package.json` の `skills` に書きます。`vp install` をせずに入れ直すときは、リポジトリの直下で次を実行します。

```sh
vp run skills
```

## コメント

コードそのものを、唯一の正本の仕様とします。メモや説明のコメントを書きません。仕様を別の Markdown ドキュメントに複製して増やしません。

Issue、PR、各コメントには、変更履歴として残す価値のある情報だけを書きます。重複として閉じるときにコメントは要らず、状況の実況や差分の言い換えも書きません。エージェントのモデル名の署名は、誰がどのエージェントでやったかが Git から読み取れないため、必ず付けます。書式は github スキルに従います。

## デプロイ

ロールバック不可能な作業のみ確認を行う。ビルドステップがデプロイを含む場合などに注意し、意図せぬ変更によるダウンタイムを発生させないように心がけつつ、コンテキスト的に、自律的な作業を求められている・包括的な許可を与えられていると判断できる場合は作業を継続する。

エージェントがすでに実行できる操作（`pulumi up` や、Actions の `workflow_dispatch` によるデプロイなど）の許可を求めても、何も増えません。守りは確認ではなく、次の技術的な規則に置きます。デプロイやリリースのワークフローは `workflow_dispatch` の手動実行だけです。方針は START.md の「デプロイの方針」に従います。

## 構成

pnpm と Vite+ のモノレポです。

- `apps/extension`: Live に読み込まれる Extension。HTTP サーバー、MCP ツール、OSC 連携、録音を含みます。
- `packages/cypher`: Cypher サブセットの tokenizer、parser、evaluator。
- `packages/lom-schema`: LOM のラベル定義と継承、クエリの契約。
- `packages/env`、`packages/error`、`packages/log`、`packages/json`: 環境変数の zod スキーマ、エラー、ログ、`bigint` を扱える JSON 直列化。各パッケージで独自に実装せず、これらを使います。

## Ableton Extensions SDK

SDK は Ableton の再配布できない提供物です。`ableton-sdk/` に `.tgz` を置いて使い、コミットしません（NOTICE を参照）。`apps/extension` の依存の解決、型検査、ビルド、`pnpm package` には SDK が要ります。PR の CI には SDK がないので、`@live-connector/extension` を除いて install し、`packages/` の検査とテストだけを行います。Extension の型検査、テスト、ビルドは、SDK を置いた手元で `vp run verify`、`vp test`、`pnpm package` を通してから push します。

## コード規約

- 変数は `snake_case`、関数は `camelCase`、型は `PascalCase`、環境変数は `CONSTANT_CASE`。インデントは 4 スペース。
- 環境変数や外部 API のレスポンスが欠けているとき、既定値で補わずにエラーにします。
- 依存は `package.json` を直接編集せず、`vp add` で追加します。
