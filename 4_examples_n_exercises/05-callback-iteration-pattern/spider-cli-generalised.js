// import { spider } from './spider-v2-generalised.js';
import {spider } from './exericise.js'

const url = process.argv[2];
const maxDepth = Number.parseInt(process.argv[3], 10) || 1;

spider(url, maxDepth, err => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log("Download Complete");
})
