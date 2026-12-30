const poses = {
  laptop: "typing on a laptop beside coffee and books",
  book: "reading a technical book",
  terminal: "holding up a tiny terminal",
  thinking: "thinking through a problem",
  coffee: "sipping coffee",
  hooray: "celebrating a passing test",
  sleep: "sleeping on a book",
};

export type Pose = keyof typeof poses;

export function trico(pose: Pose) {
  return {
    src: "/trico/" + pose + ".webp",
    alt: "Trico, a green triceratops with round glasses, " + poses[pose],
    width: pose === "laptop" ? 1080 : 460,
    height: pose === "laptop" ? 720 : 460,
  };
}
