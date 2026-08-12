export const isValidTourEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email.trim());

export const buildTourBookingUrl = ({
  email,
  date,
  time,
}: {
  email: string;
  date: string;
  time: string;
}) => {
  const params = new URLSearchParams({ email: email.trim(), date, time });
  return `/schedule-visit?${params.toString()}`;
};
