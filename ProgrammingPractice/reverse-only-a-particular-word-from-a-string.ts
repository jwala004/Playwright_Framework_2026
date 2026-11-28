const str : string = 'Playwright is awesome' // reverse 'awesome' only maintaing its position

const strarr : string[]  = str.split(' ')

const reverseOnlySpecificString = () : string => {
    let finalString = ''
   
    for(const ss of strarr){
    
    if(ss === 'awesome'){
        finalString = finalString + reverseString(ss)
    }else{
        finalString = finalString + ss + ' '
    }
    }
    return finalString
}

const reverseString = (inputstr : string) : string => {
    let reversedstring = ''
    for(let i = inputstr.length - 1; i >= 0; i--){
        reversedstring = reversedstring + inputstr.charAt(i)
    }
    return reversedstring
}

console.log(reverseOnlySpecificString())
