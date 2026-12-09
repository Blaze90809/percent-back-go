export const formatTime = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 6);
  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 4) {
    return `${digits.slice(0, digits.length - 2)}:${digits.slice(digits.length - 2)}`;
  }
  return `${digits.slice(0, digits.length - 4)}:${digits.slice(
    digits.length - 4,
    digits.length - 2
  )}:${digits.slice(digits.length - 2)}`;
};

export const parseTimeToSeconds = (timeString) => {
  const parts = timeString.trim().split(':');
  if (parts.length !== 2 && parts.length !== 3) {
    return 0;
  }

  const nums = parts.map((p) => (p === '' ? Number.NaN : Number.parseInt(p, 10)));
  if (nums.some((n) => Number.isNaN(n) || n < 0)) {
    return 0;
  }

  if (nums.length === 2) {
    return nums[0] * 60 + nums[1];
  }
  return nums[0] * 3600 + nums[1] * 60 + nums[2];
};

export const calculatePercentBack = (userRaceTime, firstPlaceTime) => {
  const userTimeSeconds = parseTimeToSeconds(userRaceTime);
  const firstPlaceTimeSeconds = parseTimeToSeconds(firstPlaceTime);

  if (userTimeSeconds > 0 && firstPlaceTimeSeconds > 0) {
    return ((userTimeSeconds - firstPlaceTimeSeconds) / firstPlaceTimeSeconds) * 100;
  }
  return null;
};
