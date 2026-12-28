const visualizer = document.getElementById("visualizer");
const algorithm = document.getElementById("algorithm");

let array = [];
let running = false;
let paused = false;
let runId = 0;

function generateArray() {
  runId++;
  running = false;
  paused = false;

  array = Array.from({ length: 25 }, () =>
    Math.floor(Math.random() * 250) + 20
  );

  render();
}

function render() {
  visualizer.innerHTML = "";

  array.forEach(value => {
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = value + "px";
    visualizer.appendChild(bar);
  });
}

async function wait(id) {
  while (paused && id === runId) {
    await new Promise(r => setTimeout(r, 100));
  }

  await new Promise(r => setTimeout(r, 100));

  if (id !== runId) throw new Error("Stopped");
}

async function swap(i, j, id) {
  await wait(id);

  [array[i], array[j]] = [array[j], array[i]];
  render();
}

async function bubbleSort(id) {
  for (let i = 0; i < array.length; i++) {
    for (let j = 0; j < array.length - i - 1; j++) {
      await wait(id);

      if (array[j] > array[j + 1]) {
        await swap(j, j + 1, id);
      }
    }
  }
}

async function selectionSort(id) {
  for (let i = 0; i < array.length; i++) {
    let min = i;

    for (let j = i + 1; j < array.length; j++) {
      await wait(id);

      if (array[j] < array[min]) {
        min = j;
      }
    }

    if (min !== i) await swap(i, min, id);
  }
}

async function insertionSort(id) {
  for (let i = 1; i < array.length; i++) {
    let j = i;

    while (j > 0 && array[j - 1] > array[j]) {
      await swap(j - 1, j, id);
      j--;
    }
  }
}

async function quickSort(low, high, id) {
  if (low >= high) return;

  let pivot = array[high];
  let i = low;

  for (let j = low; j < high; j++) {
    await wait(id);

    if (array[j] < pivot) {
      await swap(i, j, id);
      i++;
    }
  }

  await swap(i, high, id);
  await quickSort(low, i - 1, id);
  await quickSort(i + 1, high, id);
}

document.getElementById("start").onclick = async () => {
  if (running) {
    paused = false;
    return;
  }

  running = true;
  paused = false;
  const id = ++runId;

  try {
    switch (algorithm.value) {
      case "bubble":
        await bubbleSort(id);
        break;
      case "selection":
        await selectionSort(id);
        break;
      case "insertion":
        await insertionSort(id);
        break;
      case "quick":
        await quickSort(0, array.length - 1, id);
        break;
    }

    if (id === runId) {
      document.querySelectorAll(".bar").forEach(bar => {
        bar.style.background = "#22c55e";
      });
    }
  } catch (error) {
    // Sorting stopped by reset.
  } finally {
    if (id === runId) running = false;
  }
};

document.getElementById("pause").onclick = () => {
  if (running) paused = true;
};

document.getElementById("generate").onclick = generateArray;
document.getElementById("reset").onclick = generateArray;
algorithm.onchange = generateArray;

generateArray();