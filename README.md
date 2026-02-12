## FreeConverter

API de conversão de vídeo para MP4 (H.264 + AAC).

### Requisitos

- Node.js 18+ (com `fetch` global).
- FFmpeg instalado e disponível no `PATH` (ex.: `ffmpeg -version` funciona no terminal).

### Instalação

```bash
npm install
```

### Execução em desenvolvimento

```bash
npm run dev
```

A API iniciará por padrão em `http://localhost:3333`.

### Endpoints

- `POST /jobs`
  - **Opção 1 – JSON**:
    - Body: `{ "inputUrl": "https://exemplo.com/video.mp4" }`
  - **Opção 2 – multipart/form-data**:
    - Campo de arquivo: `file`.
  - Retorno (202):
    - `{ "ok": true, "jobId": "..." }`

- `GET /jobs/:jobId`
  - Retorna:
    - `status`: `queued | processing | done | error`
    - `outputUrl`: URL para download quando `status === "done"`.

- `GET /files/:fileId`
  - Faz streaming do arquivo MP4 convertido (`video/mp4`), usando `fileId` igual ao `jobId`.

### Fluxo típico

1. Criar job:

```bash
curl -X POST http://localhost:3333/jobs \
  -H "Content-Type: application/json" \
  -d '{"inputUrl": "https://exemplo.com/video.mp4"}'
```

2. Consultar status:

```bash
curl http://localhost:3333/jobs/<jobId>
```

3. Quando `status = done`, acessar `outputUrl` para baixar o MP4 convertido.

