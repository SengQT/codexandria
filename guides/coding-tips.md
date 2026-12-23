# Coding tips and fun facts

Small changes that make code faster or safer. The speeds were measured once, on one computer, with small tests, so yours will differ. Write clear code first. Speed matters mostly for big lists and for code that runs very often.

## Python: check membership with a set, not a list, when the list is big

Slower:

```python
numbers = list(range(10000))
9999 in numbers
```

Faster:

```python
numbers = set(range(10000))
9999 in numbers
```

**Result:** 133 microseconds with the list, 0.05 with the set: about 2,600 times faster.

A list is checked item by item. A set jumps almost straight to the answer. This test looked for the last item, which is the worst case for a list. For a few items, or a single check, use whichever is clearer.

## Python: take items from the front of a queue with deque, not pop(0)

Slower:

```python
queue = list(range(50000))
while queue:
    queue.pop(0)
```

Faster:

```python
from collections import deque

queue = deque(range(50000))
while queue:
    queue.popleft()
```

**Result:** 256 milliseconds with the list, 4 with the deque: about 65 times faster.

`pop(0)` moves every other item one place forward. `popleft()` does not. For a short list you will not notice.

## Python: add up a list with sum() instead of your own loop

Slower:

```python
total = 0
for number in numbers:
    total += number
```

Faster:

```python
total = sum(numbers)
```

**Result:** 318 microseconds for the loop, 34 for `sum()`, with 10,000 numbers: about 9 times faster.

`sum()` does the loop inside Python's own fast code. It is also shorter, so use it for small lists too.

## Python: use a list comprehension because it is shorter; it is only a little faster

Longer:

```python
doubled = []
for number in numbers:
    doubled.append(number * 2)
```

Shorter:

```python
doubled = [number * 2 for number in numbers]
```

**Result:** 873 microseconds for the loop, 743 for the comprehension, with 10,000 numbers: only about 1.2 times faster.

People often say it is much faster. In this test it was not. Keep the normal loop when each step does several things.

## Python: never use a list as a default value, because every call shares it

Surprising:

```python
def add(item, items=[]):
    items.append(item)
    return items

print(add("a"))
print(add("b"))
```

Safer:

```python
def add(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

**Result:** The first version prints `['a']` and then `['a', 'b']`. The second gives a new list each time.

Python makes the default value once, when it reads the function, not each time you call it.

## JavaScript: use a Set, not includes(), to check many items against a big list

Slower:

```js
const found = wanted.filter((id) => ids.includes(id))
```

Faster:

```js
const known = new Set(ids)
const found = wanted.filter((id) => known.has(id))
```

**Result:** 10.7 milliseconds with `includes()`, 0.02 with the Set, for 1,000 checks in 10,000 items: about 440 times faster.

The time to make the Set was not counted. For one check, `includes()` is simpler and fine.

## JavaScript: add to a list in a loop with push(), not by copying it with ...

Slower:

```js
let list = []
for (let i = 0; i < 5000; i++) list = [...list, i]
```

Faster:

```js
const list = []
for (let i = 0; i < 5000; i++) list.push(i)
```

**Result:** 21.7 milliseconds with copying, 0.02 with `push()`: about 940 times faster.

`[...list, i]` copies the whole list every time. One copy is fine, and React state needs a new list, so use it there.

## JavaScript: put items in a Map when you look up many of them by id

Slower:

```js
const found = wanted.map((id) => users.find((user) => user.id === id))
```

Faster:

```js
const byId = new Map(users.map((user) => [user.id, user]))
const found = wanted.map((id) => byId.get(id))
```

**Result:** 18.9 milliseconds with `find()`, 0.6 with the Map, for 1,000 lookups in 10,000 users: about 32 times faster.

This time includes making the Map. For one lookup, use `find()`.

## JavaScript: wait for separate jobs together with Promise.all, not one by one

Slower:

```js
for (const url of urls) {
  await load(url)
}
```

Faster:

```js
await Promise.all(urls.map((url) => load(url)))
```

**Result:** Five jobs of 100 milliseconds each took 503 milliseconds one by one and 101 together.

The test used timers in place of real downloads. Do not do this when one job needs the result of another, or with thousands of downloads at once.

## JavaScript: give sort() a rule for numbers, or 10 comes before 9

Surprising:

```js
[10, 9, 1].sort()
```

Safer:

```js
[10, 9, 1].sort((a, b) => a - b)
```

**Result:** The first gives `[1, 10, 9]`. The second gives `[1, 9, 10]`.

Without a rule, `sort()` compares the values as text, and the text "10" comes before "9".

## JavaScript: count money in whole cents, because 0.1 + 0.2 is not exactly 0.3

Surprising:

```js
0.1 + 0.2 === 0.3
```

Safer:

```js
const cents = 10 + 20
const price = cents / 100
```

**Result:** The first is `false`, because `0.1 + 0.2` gives `0.30000000000000004`. The second gives `0.3`.

Computers store these numbers in binary, where 0.1 has no exact form. Python and many other languages do the same.

## TypeScript: list the allowed words in a type, and typing mistakes show up in the editor

Easy to get wrong:

```ts
function move(direction: string) {}

move("lefft")
```

Safer:

```ts
function move(direction: "left" | "right") {}

move("lefft")
```

**Result:** The first gives no warning. The second is an error before you run anything.

This costs no speed, because types are removed before the code runs. For the same reason, types do not check data that arrives from users or other servers.

## Go: give make() the size when you know how many items you will add

Slower:

```go
var list []int
for i := 0; i < 100000; i++ {
	list = append(list, i)
}
```

Faster:

```go
list := make([]int, 0, 100000)
for i := 0; i < 100000; i++ {
	list = append(list, i)
}
```

**Result:** 2.4 milliseconds without a size, 0.46 with one: about 5 times faster.

Without a size, Go must move the list to a bigger place again and again. For short lists the plain version is fine.

## Go: join many pieces of text with strings.Builder, not +=

Slower:

```go
text := ""
for i := 0; i < 10000; i++ {
	text += "x"
}
```

Faster:

```go
var text strings.Builder
for i := 0; i < 10000; i++ {
	text.WriteString("x")
}
result := text.String()
```

**Result:** 20 milliseconds with `+=`, 0.04 with the Builder: about 490 times faster.

`+=` makes a new copy of the whole text each time. For joining two or three pieces, use `+`.

## Rust: add --release before you judge how fast your program is

Slower:

```sh
cargo run
```

Faster:

```sh
cargo run --release
```

**Result:** A loop with 20 million steps took 258 milliseconds without optimisation and 46 with it: about 5.6 times faster.

The normal build is made to compile quickly and catch mistakes, so use it while you write. The test ran `rustc` directly, without and with `-O`, which is close to these two commands.

## C++: choose std::vector before std::list, even for simple loops

Slower:

```cpp
std::list<int> numbers(5000000, 1);
long total = std::accumulate(numbers.begin(), numbers.end(), 0L);
```

Faster:

```cpp
std::vector<int> numbers(5000000, 1);
long total = std::accumulate(numbers.begin(), numbers.end(), 0L);
```

**Result:** 17.6 milliseconds with the list, 2.8 with the vector: about 6 times faster.

A vector keeps its items side by side, which suits how computers read memory. A list can still be right when you must keep pointers to items while adding and removing others.

## Bash: let grep read the whole file instead of starting it once for every line

Slower:

```bash
while read -r line; do
  echo "$line" | grep -q 7
done < numbers.txt
```

Faster:

```bash
grep -c 7 numbers.txt
```

**Result:** 22 seconds for the loop, 0.004 for one `grep`, with 3,000 lines.

The loop starts a new program for every line, and starting programs is slow. For a handful of lines it does not matter.

## Bash: put quotes around variables, or a file name with a space becomes two names

Surprising:

```bash
file="my file.txt"
ls $file
```

Safer:

```bash
file="my file.txt"
ls "$file"
```

**Result:** The first looks for `my` and `file.txt` and finds neither. The second finds the file.

With `rm` in place of `ls`, the first version could delete the wrong files.

## SQL: add an index to a column you often search by

Slower:

```sql
SELECT id FROM users WHERE email = 'sam@example.com';
```

Faster:

```sql
CREATE INDEX users_email ON users (email);

SELECT id FROM users WHERE email = 'sam@example.com';
```

**Result:** 11.6 milliseconds without the index, 0.002 with it, in SQLite with 200,000 users: about 4,900 times faster.

Without an index the database reads every row. Each index makes saving a little slower and takes space, so do not add one to every column.

## Git: find a commit you lost after a reset with git reflog

Looks lost:

```sh
git reset --hard HEAD~1
```

Get it back:

```sh
git reflog
git branch rescue 'HEAD@{1}'
```

**Result:** The lost commit is on the new branch `rescue`.

Git keeps old commits for a while. It cannot bring back changes you never committed, and `HEAD@{1}` is only right when the reset was the last thing you did, so read the list first.
