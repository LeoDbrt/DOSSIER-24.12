export function isCorrectOrder(user, correct) {
  return user.length === correct.length && user.every((item, i) => item === correct[i]);
}
