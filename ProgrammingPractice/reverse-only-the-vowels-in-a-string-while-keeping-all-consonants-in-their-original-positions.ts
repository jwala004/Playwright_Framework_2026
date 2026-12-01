function reverseVowels(str: string): string {
    const vowels: string[] = [];
    const chars: string[] = str.split("");

    // Step 1: Collect all vowels
    for (let char of chars) {

        if(char === 'a' || char === 'e' ||char === 'i' ||char === 'o' ||char === 'u'){
            vowels.push(char);
        }

    }

    // Step 2: Replace vowels in reverse order
    for (let i = 0; i < chars.length; i++) {

        if(chars[i] === 'a' || chars[i] === 'e' ||chars[i] === 'i' ||chars[i] === 'o' ||chars[i] === 'u'){
            chars[i] = vowels.pop()! // using '!' ensures the value is never going to be undefined. 
            // ! is TypeScript's non-null assertion operator. It tells TypeScript that the value will not be undefined.
        } 

    }

    // Step 3: Convert array back to string
    return chars.join("");
}
console.log(reverseVowels("icecream")); // acecreim
