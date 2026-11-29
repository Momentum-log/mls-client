/** Self-check for pagination math. Run: `bun utils/pagination.check.ts` */
import assert from "node:assert/strict";
import { formatPaginationRange, getPaginationRange } from "./pagination";

const empty = getPaginationRange(1, 10, 0);
assert.equal(empty.totalPages, 1);
assert.equal(empty.safePage, 1);
assert.equal(empty.startItem, 0);
assert.equal(empty.endItem, 0);
assert.equal(formatPaginationRange(empty.startItem, empty.endItem, 0), "0 of 0");

const p1 = getPaginationRange(1, 10, 33);
assert.equal(p1.totalPages, 4);
assert.equal(p1.startItem, 1);
assert.equal(p1.endItem, 10);
assert.deepEqual(p1.visiblePages, [1, 2, 3, 4]);
assert.equal(formatPaginationRange(p1.startItem, p1.endItem, 33), "1–10 of 33");

const p4 = getPaginationRange(99, 10, 33);
assert.equal(p4.safePage, 4);
assert.equal(p4.startItem, 31);
assert.equal(p4.endItem, 33);

const many = getPaginationRange(5, 10, 100);
assert.deepEqual(many.visiblePages, [1, "ellipsis", 4, 5, 6, "ellipsis", 10]);

console.log("pagination: ok");
