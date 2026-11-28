const str : string = 'Playwright*is*awesome'
const strarr : string[]  = str.split('*')

const reverseOnlySpecificString = () : string => {
    
    let finalString = ''
   
    for(const ss of strarr){
    finalString = finalString + reverseString(ss) + '*'
    }
    return finalString.slice(0, finalString.length - 1)
}

const reverseString = (inputstr : string) : string => {
    let reversedstring = ''
    for(let i = inputstr.length - 1; i >= 0; i--){
        reversedstring = reversedstring + inputstr.charAt(i)
    }
    return reversedstring
}

console.log(reverseOnlySpecificString())
