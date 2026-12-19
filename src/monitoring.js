export const initMonitoring = async () => {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!import.meta.env.PROD || !dsn) return undefined;

  const { init, reactErrorHandler } = await import("@sentry/react");
  init({
    dsn,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    sendClientReports: false,
    integrations: (defaults) => defaults.filter(({ name }) =>
      !["Breadcrumbs", "BrowserSession", "HttpContext"].includes(name),
    ),
    beforeSend: (event) => {
      delete event.breadcrumbs;
      delete event.request;
      delete event.user;
      return event;
    },
  });

  return {
    onUncaughtError: reactErrorHandler(),
    onCaughtError: reactErrorHandler(),
    onRecoverableError: reactErrorHandler(),
  };
};
