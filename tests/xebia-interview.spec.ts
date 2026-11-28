import {expect, test} from '@playwright/test'

// test.use({ storageState: { cookies: [], origins: [] } })

test('xebia interview', async({page}) => {

//     await page.goto('https://www.amazon.in/ref=nav_logo')

//     await page.getByRole('link', {name : 'Mobiles'}).click()

//     await page.locator("#s-refinements > div:nth-child(4) > ul > li:nth-child(1) > span > a > span").click()

//     // await page.locator("//span[@class='a-dropdown-prompt']").click()
//     // .selectOption({label: 'Price: Low to High'})

// // selectOption({ label: "India" })

//     // await page.locator("//span[@class='a-dropdown-prompt']").click()
//     // await page.locator("//span[text()='Bestselling']").click()
//     // await page.locator("//span[@class='a-dropdown-container']").click()


//     // 
//     // await page.locator("#s-result-sort-select_1").click()
    
// // await page.locator('#s-result-sort-select').click();
// await page.locator("//span[@class='a-dropdown-container']//span[@id='a-autoid-0']").click();


//  await page.locator('#s-result-sort-select')
//         .selectOption({ label: 'Price: Low to High' });

//     await page.pause()

})


test('xebia intervieww', async({page}) => {

    await page.goto('https://www.amazon.in/')

    await page.getByRole('link', {name : 'Mobiles'}).click()

    // await page.locator("#s-refinements > div:nth-child(4) > ul > li:nth-child(1) > span > a > span").click()
    await page.getByRole('checkbox',{name : 'Samsung'}).click()

    await page.locator("//span[@class='a-dropdown-container']//span[@id='a-autoid-0']").click();

    await page.locator('#s-result-sort-select')
        .selectOption({ label: 'Price: Low to High' });

    await expect(page.locator('#s-result-sort-select'))
        .toHaveValue('price-asc-rank');

    await page.waitForSelector('div#content', { timeout: 5000 });

    await page.pause()

})