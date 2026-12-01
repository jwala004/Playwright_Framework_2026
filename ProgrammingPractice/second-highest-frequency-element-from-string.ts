const str : string = 'appleapplezl'
const strarr = [...str]
const map = new Map<string, number>()

for(const char of strarr){
    map.set(char, (map.get(char) ?? 0) + 1)
}
console.log(map) //  Map (5) {"a" => 2, "p" => 4, "l" => 2, "e" => 2, "z" => 1}
const frequencymaparray  = Array.from(map.entries())
console.log(frequencymaparray) // [["a", 2], ["p", 4], ["l", 3], ["e", 2], ["z", 1]] 

frequencymaparray.sort((a, b) => a[1] - b[1])
console.log(frequencymaparray) // sorted array on the basis of frequency [["z", 1], ["a", 2], ["e", 2], ["l", 3], ["p", 4]] 

console.log(frequencymaparray[frequencymaparray.length - 2][0]) // second highest frequency element

