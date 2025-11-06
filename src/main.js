import JSZip from "jszip";

const zipInput = document.getElementById("zipInput");
const soundInput = document.getElementById("soundInput");
const button = document.getElementById("submit");

async function loadEmptyOgg() {
  const response = await fetch("/empty.ogg");
  const arrayBuffer = await response.arrayBuffer();
  return arrayBuffer;
}

const emptyData = await loadEmptyOgg();

console.log(emptyData)

button.addEventListener("click", async () => {
    const zipFile = zipInput.files[0];
    const soundFile = soundInput.files[0];

    if (!zipFile || !soundFile) {
      alert("Please choose both a ZIP file and a sound file.");
      return;
    }

    const zipData = await zipFile.arrayBuffer();
    const soundData = await soundFile.arrayBuffer();
    const zip = await JSZip.loadAsync(zipData);
    const mainPattern = /^(?:drum|soft|normal)-hitnormal/i;
    const silentPattern = /^(?:drum-|soft-|normal-)/i;

    zip.forEach((relativePath, file) => {
      const name = relativePath.split('/').pop();
      if (mainPattern.test(name)) {
        zip.file(relativePath, soundData);
      } else if (silentPattern.test(name)) {
        zip.file(relativePath, emptyData);
      }
    });

    const newZip = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(newZip);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modified.osk";
    a.click();
    URL.revokeObjectURL(url);
  });