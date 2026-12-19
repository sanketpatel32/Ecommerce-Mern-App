// Both seeder modes delete orders, users and products before doing anything else.
export const seedAction = (args, environment) => {
  if (environment !== 'development') return null;
  if (args.length === 1 && args[0] === '--confirm-reset') return 'import';
  if (args.length === 2 && args[0] === '-d' && args[1] === '--confirm-reset') return 'destroy';
  return null;
};
