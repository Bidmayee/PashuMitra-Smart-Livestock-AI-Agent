import app from './app';
import { config } from './config/env';

const port = config.port;

app.listen(port, () => {
  console.log(`=========================================`);
  console.log(` PashuMitra AI Backend server is running`);
  console.log(` Port: ${port}`);
  console.log(` Environment: ${config.nodeEnv}`);
  console.log(` CORS Origin: ${config.corsOrigin}`);
  console.log(`=========================================`);
});
