const cron = require("node-cron");
const Case = require("../models/Case");

function isOlderThanSevenWorkingDays(date) {
  if (!date) return false;
  const now = new Date();
  let workingDays = 0;
  const cursor = new Date(date);

  while (cursor < now && workingDays <= 7) {
    const day = cursor.getDay(); // 0 = Sun, 6 = Sat
    if (day !== 0 && day !== 6) {
      workingDays += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return workingDays > 7;
}

async function runEscalations() {
  const candidates = await Case.find({
    status: { $in: ["assigned", "in_progress"] },
  });

  const updates = candidates
    .filter((c) => isOlderThanSevenWorkingDays(c.assignedAt))
    .map((c) =>
      Case.findByIdAndUpdate(
        c._id,
        { status: "escalated", escalatedAt: new Date() },
        { new: true }
      )
    );

  if (updates.length) {
    // eslint-disable-next-line no-console
    console.log(`Escalation job: escalating ${updates.length} cases`);
    await Promise.all(updates);
  }
}

// Run once a day at 08:00 server time
cron.schedule("0 8 * * *", () => {
  runEscalations().catch((err) =>
    // eslint-disable-next-line no-console
    console.error("Escalation job failed", err)
  );
});

module.exports = { runEscalations };

