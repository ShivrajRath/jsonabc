[![Build Status][travis-icon]][travis]

## JSON ABC

Sorts JSON object alphabetically. It supports nested objects, arrays and collections. Works offline and beautifies JSON object too.

### Try it (Demo)

[JSON ABC][]

### Supports

- Beautifies JSON
- Sorts Plain Objects, Collections, Arrays
- Has offline supports
- IE9+ Support
- Mobile/ Tablet friendly
- Sorting plain arrays is optional

### Download

`npm install jsonabc`

### Usage

1.  Used directly in Node:
    ```js
    var myJsonAbc = require("jsonabc");
    var input = { c: 0, b: 1, a: 0 };
    var sortedObj = myJsonAbc.sortObj(input);
    var sortedJson = myJsonAbc.sort(JSON.stringify(input));
    ```
    `sortObj` takes a JavaScript object and returns a sorted object. `sort` takes JSON text and returns JSON text.

2.  Built by Browserify, for use directly in the browser:
    ```html
    <script src="dist/jsonabc.js"></script>
    <script>
      var output = jsonabc.sort('{"c":0,"b":1,"a":0}');
    </script>
    ```

3.  On the command line:
    ```sh
    npx jsonabc < input.json > sorted.json
    ```
    The command reads one JSON value from stdin and writes the sorted, formatted JSON to stdout.
    Empty input or a parse error produces a message on stderr and a nonzero exit status.

### Example

It converts this

```json
{
  "object": {
    "b": 2,
    "a": 1,
    "d": 4,
    "c": 3
  },
  "array": ["d", "1", "c", "a", "b"],
  "collection": [
    {
      "b": 2,
      "a": 1,
      "d": 4,
      "c": 3
    },
    {
      "__b1": 2,
      "__a2": 1,
      "__d3": 4,
      "__c4": 3
    },
    ["d", "1", "c", "a", "b"]
  ]
}
```

to this

```json
{
  "array": ["1", "a", "b", "c", "d"],
  "collection": [
    ["1", "a", "b", "c", "d"],
    {
      "__a2": 1,
      "__b1": 2,
      "__c4": 3,
      "__d3": 4
    },
    {
      "a": 1,
      "b": 2,
      "c": 3,
      "d": 4
    }
  ],
  "object": {
    "a": 1,
    "b": 2,
    "c": 3,
    "d": 4
  }
}
```

---

License: [MIT][]

[json abc]: https://novicelab.org/jsonabc "JSON ABC online"
[travis-icon]: https://travis-ci.org/ShivrajRath/jsonabc.svg?branch=master
[travis]: https://travis-ci.org/ShivrajRath/jsonabc "Build status — Travis-CI"
[mit]: https://mit-license.org/2016?c=ShivrajRath
