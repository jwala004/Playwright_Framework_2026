# Sapient
# // Navigate to: https://www.saucedemo.com/
// Login using:
// Username: standard_user
// Password: secret_sauce
// Verify successful login by checking that the inventory page is loaded.

// Add the following items to the cart:
// “Sauce Labs Backpack”
// “Sauce Labs Bike Light”

// Navigate to the cart and verify both items are present.
// Swag Labs
// Sauce Labs Swag Labs app

# Explain the uses of oops concepts in your framework


# Quadrant
# 1. clicks on submit button to do login and checks for the API response and verifies that the response is 200, and check the success message is displayed.

# 2. strict-mode violation error (When do we get this error, and how to resolve it?)

# 3.


# EPAM:
1. Parallelism question
fullyParallel : true
workers : 4

answer: 4 workers will run in parallel even when only one file is pending with multiple test-cases, or there is only file with multiple test-cases, 4 workers will run in parallel.

fullyParallel : false
workers : 4

answer: 4 workers will run in parallel, but when a single file will be pending with multiple test-cases, then test-cases will run sequentially.

2. async vs await
why we are using await keyword, if we have timeout property that we can set or define in 'playwright.config.ts' file

3. 


=====================================================================================================================================================
DXC Interview questions:
1. Today I was asked an interview question, it was something like on a page some random security questions are getting loaded, each time differently, and for each each question there 
are some values in the dropdown. how would you automate it?
2. 
3. 
4. 
5. 
=====================================================================================================================================================
Luxsoft  Interview questions:
1. web table - price column -  price is in dollar, we have to get the prices greater than 500$, and put in descending order, return it in double.
2. 
3. 

=====================================================================================================================================================
Genpact  Interview questions:
2nd round:
1. // scenario: in a page there are 5 products listed [name, price, size, quantity], add to cart button(common loator).
- click on add to cart button for product with price 399

await page.locator('.prices').filter({hasText : 399}).getByRole('button', {name : 'Add to Cart'}).click()

- model hadling for first time user

2. If a user logins into the system, then sometimes a pop up shows and sometimes it doesn't. Write the code to handle this scenario, so that test-execution doesn't get obstructed.

const modelState: boolean = await page.locator('.model').isVisible();

if(modelState){
await page.getByRole('button', {name : 'Close'}).click()
// now start execution
}else{
// continue the execution
}

1st round:
1. Adavantages of TestNG
2. Program (reverse string maintaining its position)
3. Parallel execution
4. 






