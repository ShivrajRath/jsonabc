const expect = require('chai').expect;
const { spawnSync } = require('child_process');

const jsonabc = require('./index');

describe('Trailing commas', function () {
  it('should remove from plain object', function () {
    expect(jsonabc.cleanJSON("{a: 'b', }")).to.be.equal("{a: 'b'}");
  });
  it('should remove from plain array', function () {
    expect(jsonabc.cleanJSON("[ 'b', ]")).to.be.equal("[ 'b']");
  });
});

describe('Sorting', function () {
  let input,
    inputPlainArrInPlainObj,
    outputPlainArrInPlainObj,
    expectedOutput,
    expectedOutputWithoutArray,
    inputWithArbComments,
    outputWithArbComments;

  beforeEach(function () {
    input = {
      object: {
        b: 2,
        a: 1,
        d: 4,
        c: 3
      },
      array: ['d', '1', 'c', 'a', 'b'],
      collection: [
        {
          b: 2,
          a: 1,
          d: 4,
          c: 3
        },
        {
          __b1: 2,
          __a2: 1,
          __d3: 4,
          __c4: 3
        },
        ['d', '1', 'c', 'a', 'b']
      ]
    };

    expectedOutput = {
      array: ['1', 'a', 'b', 'c', 'd'],
      collection: [
        ['1', 'a', 'b', 'c', 'd'],
        {
          __a2: 1,
          __b1: 2,
          __c4: 3,
          __d3: 4
        },
        {
          a: 1,
          b: 2,
          c: 3,
          d: 4
        }
      ],
      object: {
        a: 1,
        b: 2,
        c: 3,
        d: 4
      }
    };

    expectedOutputWithoutArray = {
      array: ['d', '1', 'c', 'a', 'b'],
      collection: [
        {
          a: 1,
          b: 2,
          c: 3,
          d: 4
        },
        {
          __a2: 1,
          __b1: 2,
          __c4: 3,
          __d3: 4
        },
        ['d', '1', 'c', 'a', 'b']
      ],
      object: {
        a: 1,
        b: 2,
        c: 3,
        d: 4
      }
    };

    inputPlainArrInPlainObj = [
      {
        b: 2,
        a: 2
      },
      {
        a: 1,
        b: 1
      }
    ];

    outputPlainArrInPlainObj = [
      {
        a: 1,
        b: 1
      },

      {
        a: 2,
        b: 2
      }
    ];

    inputWithArbComments = {
      ...input,
      '@object': 'object comment',
      '@array': 'array comment'
    };

    outputWithArbComments = {
      '@array': 'array comment',
      array: ['1', 'a', 'b', 'c', 'd'],
      collection: [
        ['1', 'a', 'b', 'c', 'd'],
        {
          __a2: 1,
          __b1: 2,
          __c4: 3,
          __d3: 4
        },
        {
          a: 1,
          b: 2,
          c: 3,
          d: 4
        }
      ],
      '@object': 'object comment',
      object: {
        a: 1,
        b: 2,
        c: 3,
        d: 4
      }
    };
  });

  it('should sort complex JSON', function () {
    expect(jsonabc.sortObj(input)).to.deep.equal(expectedOutput);
  });

  it('should sort JSON without array option', function () {
    expect(jsonabc.sortObj(input, true)).to.deep.equal(
      expectedOutputWithoutArray
    );
  });

  it('should sort plain objects in plain array', function () {
    expect(jsonabc.sortObj(inputPlainArrInPlainObj)).to.deep.equal(
      outputPlainArrInPlainObj
    );
  });

  it('should retain arbComments when enabled', function () {
    expect(jsonabc.sortObj(inputWithArbComments, false, true)).to.deep.equal(
      outputWithArbComments
    );
  });
});

describe('Numeric arrays', function () {
  it('should sort numbers by value, not by their text', function () {
    expect(jsonabc.sortObj([10, 9, 1, 2, -5, 100])).to.deep.equal([
      -5, 1, 2, 9, 10, 100
    ]);
    expect(jsonabc.sort('{"a":[10,9,1,2]}', false, 0)).to.equal(
      '{"a":[1,2,9,10]}'
    );
  });
});

describe('Valid JSON fidelity', function () {
  it('should preserve delimiter-like JSON key/value text', function () {
    const input = '{"key, }":"value, ]"}';
    expect(jsonabc.cleanJSON(input)).to.equal(input);
    expect(JSON.parse(jsonabc.cleanJSON(input))).to.deep.equal({
      'key, }': 'value, ]'
    });
  });
  it('should preserve escaped-quote text in nested array sorting', function () {
    const value = { z: [{ inner: 'quoted ", } text, ]' }], a: 'top, ]' };
    const input = JSON.stringify(value);
    const expected = JSON.stringify({
      a: 'top, ]',
      z: [{ inner: 'quoted ", } text, ]' }]
    }, null, 4);
    expect(jsonabc.sort(input)).to.equal(expected);
  });
  it('should retain trailing-comma cleanup fallback when sorting', function () {
    expect(jsonabc.sort('{"b":2, "a":1, }')).to.equal(
      '{\n    "a": 1,\n    "b": 2\n}'
    );
  });
  it('should retain empty-input and error-type behavior', function () {
    expect(jsonabc.sort('')).to.equal(undefined);
    const originalError = console.error;
    console.error = function () {};
    try {
      expect(function () { jsonabc.sort('{'); }).to.throw(SyntaxError);
      expect(function () { jsonabc.sort({}); }).to.throw(TypeError);
    } finally {
      console.error = originalError;
    }
  });
});

describe('Command line', function () {
  function run (input) {
    return spawnSync(process.execPath, [require('./package.json').bin.jsonabc], {
      cwd: __dirname,
      input,
      encoding: 'utf8'
    });
  }

  it('sorts JSON from stdin and prints it with a final newline', function () {
    const result = run('{"z":[10,2],\n"a":"café"}');
    expect(result.status).to.equal(0);
    expect(result.stderr).to.equal('');
    expect(result.stdout).to.equal(JSON.stringify({ a: 'café', z: [2, 10] }, null, 4) + '\n');
  });

  it('accepts a top-level null', function () {
    expect(run('null').stdout).to.equal('null\n');
  });

  it('reports invalid or empty input on stderr and exits unsuccessfully', function () {
    for (const input of ['{', '']) {
      const result = run(input);
      expect(result.status).to.equal(1);
      expect(result.stdout).to.equal('');
      expect(result.stderr).to.include('jsonabc:');
    }
  });
});
