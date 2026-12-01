import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { categorizeProduct, applyProductCategorization, confirmedCategoryFlags } from '../src/lib/product-categorization.ts'
import { withReferenceCategories } from '../src/lib/reference-categories.ts'
import { categoryLabel } from '../src/lib/category-tree.ts'
import { matchesProduct, effectiveReviewFlags } from '../src/admin/product-tools.ts'
const catalog=withReferenceCategories({products:[],categories:[],advice:[],hero:'',contact:{}})
const categories=catalog.categories
const product=name=>({id:'p',name,brand:'Brand',category:'',description:'',image:'https://example.com/image.jpg',price:15,status:'published',sku:'ABC',barcode:'123'})
const label=name=>categoryLabel(categories,categorizeProduct(product(name),categories).categoryId)
const cases=[
 ['Microlife inhalator NEB 400','Aparati i pomagala › Inhalacija'],
 ['Toplomjer digitalni','Aparati i pomagala › Toplomjeri'],
 ['Termometar sobni','Aparati i pomagala › Termometri'],
 ['Accu-chek trakice','Aparati i pomagala › Dijabetes'],
 ['Curaprox četkica','Aparati i pomagala › Njega zuba'],
 ['Avent duda silikon','Aparati i pomagala › Dječiji program'],
 ['Babyvit kapi','Zdravlje › Vitamini i minerali'],
 ['Vitamin D3 2000 IU','Zdravlje › Vitamini i minerali'],
 ['Vitamin C 1000 mg','Zdravlje › Vitamini i minerali'],
 ['Bepanthen baby mast 5%','Ljepota i njega › Njega tijela'],
 ['Cinkova pasta','Ljepota i njega › Njega tijela'],
 ['Vichy Dercos šampon','Ljepota i njega › Njega kose i noktiju'],
 ['Avene Hydrance krema','Ljepota i njega › Njega lica'],
 ['La Roche Posay Anthelios SPF50','Ljepota i njega › Sunce i more'],
 ['Femma biotic kapsule','Zdravlje › Urogenitalni sistem'],
 ['Probiotic kapsule','Zdravlje › Probavni i disajni sistem'],
 ['Miocystinn fertile','Zdravlje › Hormonalni sistem / dijabetes / štitnjača'],
 ['Proteini whey','Sport i rekreacija › Aminokiseline i Proteini'],
 ['Magnezij sprej za sport','Sport i rekreacija › Preparati za lokalnu upotrebu'],
 ['Čaj nepoznata mješavina','Zdravlje › Ostalo'],
 ['MARISOL isotonic spray za nos 50ml','Zdravlje › Probavni i disajni sistem'],
 ['Arthryl prašak za oral rastvor 20x1500 glukozamin','Zdravlje › Mišići / zglobovi / kosti'],
 ['Dabur Vatika maska za kosu 500 ml','Ljepota i njega › Njega kose i noktiju'],
 ['NW VITAMINI ZA KOSU TBL A60','Zdravlje › Koža / kosa / nokti'],
 ['Avent krema za bradavice SCF504/30','Ljepota i njega › Njega tijela'],
 ['Štitnici za bradavice sil. stand.','Aparati i pomagala › Dječiji program'],
 ['Avene blagi gel za uklanjanje šminke oko očiju','Ljepota i njega › Njega lica'],
 ['Penaten baby puder a100g','Ljepota i njega › Njega tijela'],
 ['Čaj zeleni biofarm a100g','Zdravlje › Ostalo'],
 ['Royal Jelly Kinder 500 mg 10x10 ml','Zdravlje › Vitalnost'],
 ['Durex Feel intimate A12','Zdravlje › Spolnost / afrodizijaci / potencija'],
]
test('representative real product families route to the specific supplied subcategory',()=>{for(const [name,expected] of cases)assert.equal(label(name),expected,name)})
test('dose units and ambiguous forms never masquerade as vitamins or medical devices',()=>{
 for(const name of ['Aspirin tbl 100 mg','Aspirin 100 mg 30 tableta','Andol GR 75 mg','Vitamin C serum','Avene eye contour cream','Brontio prašak za inhalaciju 18mcg','Novi brend X kapsule'])assert.equal(categorizeProduct(product(name),categories).confidence,'review',name)
})
test('bulk categorization changes only category and review metadata; retries are stable',()=>{
 const input=[{...product('Vitamin D3'),sourceId:'42',sourceType:'otc',oldPrice:20,reviewFlags:['duplicate_barcode']},product('Nepoznat proizvod')]
 const before=structuredClone(input)
 const result=applyProductCategorization(input,categories)
 for(let i=0;i<input.length;i++){const {category,reviewFlags,...rest}=result[i];const {category:oldCategory,reviewFlags:oldFlags,...previous}=before[i];assert.deepEqual(rest,previous)}
 assert.deepEqual(input,before)
 assert.deepEqual(applyProductCategorization(result,categories),result)
 assert.ok(result[0].reviewFlags.includes('duplicate_barcode'))
 assert.ok(result[1].reviewFlags.includes('category_review'))
})
test('manual confirmations are protected across repeated categorization',()=>{
 const chosen={...product('Vitamin D3'),category:categories.find(c=>c.name==='Njega lica').id,reviewFlags:confirmedCategoryFlags(['category_review','duplicate_barcode'])}
 assert.equal(categorizeProduct(chosen,categories).confidence,'manual')
 assert.equal(applyProductCategorization([chosen],categories)[0],chosen)
 assert.deepEqual(chosen.reviewFlags,['duplicate_barcode','category_manual'])
})
test('category and regulatory queues stay distinct from provenance markers',()=>{
 const clear={...product('Vitamin D3'),reviewFlags:['category_auto_v1']}
 assert.deepEqual(effectiveReviewFlags(clear),[])
 assert.equal(matchesProduct(clear,'','','','','category'),false)
 const ambiguous=applyProductCategorization([product('Paracetamol 500 mg')],categories)[0]
 assert.equal(matchesProduct(ambiguous,'','','','','category'),true)
 assert.equal(matchesProduct(ambiguous,'','','','','regulatory'),true)
 assert.equal(ambiguous.status,'published')
})
