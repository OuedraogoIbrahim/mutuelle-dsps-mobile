
const ENV = {
  dev: {
    // Pour émulateur/simulateur : localhost:8080 
    // Pour appareil physique ou machine virtuelle : http://192.168.11.102:8080
    API_URL: "http://192.168.11.102:8080",
    API_TIMEOUT: 10000,
  },
  prod: {
    API_URL: "https://dgps-api.mzeba.dev",
    API_TIMEOUT: 10000,
  },
};

// Déterminer l'environnement
const getEnv = () => {
  // En dev : utiliser l'API locale
  // En prod : utiliser l'URL prod
  if (__DEV__) {
    return ENV.dev;
  }
  return ENV.prod;
};

const Config = getEnv();

export default Config;
