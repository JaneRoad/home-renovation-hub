import { serve } from '@hono/node-server';
import { createApp } from './app';
import { loadConfig } from './config';
import { Hub } from './hub';

async function main() {
  const config = loadConfig();
  const hub = new Hub(config);
  await hub.init();
  const app = createApp(hub);

  if (config.editorPasscodeIsDefault && config.isProduction) {
    console.warn('[config] 没有设置 EDITOR_PASSCODE，正在使用默认的家人口令，上线前请改掉');
  }
  if (!config.agentToken) console.warn('[config] 没有设置 AGENT_API_TOKEN，Agent 接口暂时不可用');

  const server = serve({ fetch: app.fetch, port: config.port, hostname: '0.0.0.0' }, (info) => {
    console.log(
      `装修协同站已启动：http://127.0.0.1:${info.port}　数据目录 ${config.dataDir}　存储 ${hub.storage.mode === 'gdrive' ? 'Google Drive' : '本地磁盘'}`,
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`收到 ${signal}，正在退出…`);
    server.close();
    await hub.idle();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
