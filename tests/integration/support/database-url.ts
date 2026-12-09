// Both the parent and the crash-recovery child connect only to the dedicated
// loopback database. pg can also read connection settings from URL parameters.
export function integrationDatabaseUrl(value: string | undefined) {
  if (!value) throw new Error('TEST_DATABASE_URL_REQUIRED_RUN_DB_SETUP');
  if (!URL.canParse(value)) throw new Error('LOCAL_TEST_DATABASE_REQUIRED');
  const url = new URL(value);
  const targetOptions = ['host', 'hostaddr', 'port', 'dbname', 'database', 'service', 'connectionstring', 'options'];
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.pathname !== '/aegispay_integration' ||
      !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
      Array.from(url.searchParams.keys()).some(key => targetOptions.includes(key.toLowerCase()))) {
    throw new Error('LOCAL_TEST_DATABASE_REQUIRED');
  }
  return url.href;
}
