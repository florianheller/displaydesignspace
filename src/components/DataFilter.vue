<!--
	A component that allows to apply a series of filters to a dataset and visualize it.
	C2019 Florian Heller  (florian.heller<at>gmail.com)
	License: MIT
-->
<template>
<div id="DataFilter">
	<div id="filters">
		<fieldset
			v-for="(filter, index) in filters"
			v-bind:key="index"
			:id="'filter-'+index"
			v-bind:class="{ active: isFilterActive(filter) }"
		>
		<legend>{{capitalize(filter.key)}}</legend>
			<input :id="'filter-'+index+'-enable'" type="checkbox" :value="index" v-model="activeFilters">
			<ul	class="segmented-control">
				<li v-for="(value, vindex) in filter.values" :key="vindex" class="segmented-control__item">
					<input :id="index+vindex+value" v-bind:type="filter.multipleSelection ?  'checkbox' : 'radio'"  :value="value" v-model="filter.filterValues" class="segmented-control__input">
					<label class="segmented-control__label" :for="index+vindex+value">{{capitalize(value)}}</label>
				</li>
			</ul>
<!-- 			<div>{{subFiltersForFilter(filter)}}</div> -->
		</fieldset>
	</div>
<!-- <span>Active filters: {{ activeFilters }}</span>
 --><ul class="userWrap">
	<li
	v-for="(entry, index) in filteredData"
	:key="index"
	:item="entry"
	class="user"
	@click="selectEntry(entry)"
	>
		<h2 class="title">{{ entry.name }}</h2>
		<span class="language"><strong>{{ entry.title }}</strong></span>
	</li>
</ul>
</div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { bus } from '../bus'
import { capitalize } from '../filters'

// The URL with the data to be shown and filtered
// Will be fetched asynchronously which might fail (CORB)
// Place the file in the public directory of your Vue.js project to be served locally
const apiURL = "./data/data.json";

/* A filter has the following structure:
 * filter {
 	key: String, 		// The field in the dataset which will be used to filter
 	values: [],  		// the possible values for this key
 	filterValues: [],	// the  values that are allowed for this key.
 	multipleSelection: bool, // if multiple values are allowed, these will be connected through OR
  }
  */

const wearableFilters = [
	{
	'key': 'location',
	'values': ["body", "head", "torso", "waist", "legs", "foot", "hand", "arm", "wrist"],
	'filterValues': [],
	'multipleSelection': true,
	},
	{
	'key': 'type',
	'values': ["Accessories", "Clothing", "Skin & Body"],
	'filterValues': [],
	'multipleSelection': false,
	'subfilters': [] // Subfilters only work with multipleSelection: false
	},
	{
	'key': 'audience',
	'values': ["Public", "Intermediate", "Private"],
	'filterValues': [],
	'multipleSelection': true,
	},
	{
	'key': 'infodensity',
	'values': ["1", "2", "3", "4", "5"],
	'filterValues': [],
	'multipleSelection': true,
	},
	{
	'key': 'refreshrate',
	'values': ["low", "medium", "high"],
	'filterValues': [],
	'multipleSelection': true,
	},
	{
	'key': 'persistence',
	'values': ["ephemeral", "persistent"],
	'filterValues': [],
	'multipleSelection': true,
	},
	{
	'key': 'technology',
	'values': ["LCD", "Projection", "LED", "Electrophoretic", "Electroluminescent", "Biochemical", "Electrochromic", "OLED", "Thermochromic", "CRT"],
	'filterValues': [],
	'multipleSelection': true,
	}
]; //End WearableFilters

const subFilters = [
{
	'parent': 'type',
	'parentValue': 'Accessories',
	'key': 'subtype',
	'values': ["Eyewear", "Headwear", "Chains & Necklaces", "Watches & Bracelets", "Shoes", "Bags", "Belts & Straps"],
	'filterValues': [],
	'multipleSelection': false
},
{
	'parent': 'type',
	'parentValue': 'Clothing',
	'key': 'subtype',
	'values': ["Shirts & Tops", "Jackets & Suits", "Notions", "Pants & Skirts", "Dresses", "Underwear"],
	'filterValues': [],
	'multipleSelection': false
},
{
	'parent': 'type',
	'parentValue': 'Skin & Body',
	'key': 'subtype',
	'values': ["Skin", "Hair", "Face & Neck", "Arms", "Hands & Fingers", "Legs"],
	'filterValues': [],
	'multipleSelection': false
}];

// Alternative check https://gist.github.com/jherax/f11d669ba286f21b7a2dcff69621eb72
// Based on https://stackoverflow.com/questions/44590352/filter-by-multiple-keys-and-values-javascript
const useConditions = search => a => Object.keys(search).every(
	k => a[k] === search[k] ||
	Array.isArray(search[k]) && search[k].includes(a[k]) ||
	Array.isArray(search[k]) && Array.isArray(a[k]) && search[k].some(r => a[k].includes(r)) ||
	typeof search[k] === 'object' && +search[k].min <= a[k] &&  a[k] <= +search[k].max ||
	typeof search[k] === 'function' && search[k](a[k])
	);

const emit = defineEmits(['update:modelValue'])

const filters = reactive(wearableFilters);	// The list of all possible filters, will be used later when the user can dynamically create a filter set
const activeFilters = ref([]);  // The active filters
const data = ref([]);		// The data this component works on

fetch(apiURL)
.then(res => res.json())
.then(res => (data.value = res, bus.emit('data-is-loaded', res)))
.catch(error => console.log(error));

bus.emit('body-filter', filters[0]);

bus.on('body-area-selected', (a) => {
	// Get the ID of the area filter
	let filter = filters.find(element => element.key == 'location');	//  Just make sure we only filter stuff that we know how to handle
	let area = a; // a is immutable
	if (area == "left-arm" || area == "right-arm") { // Arms have to be consolidated
		area = "arm"
	}
	if (filter) {
		// We want to toggle the filtervalues just as with the controls from this component
		let i = filter['filterValues'].indexOf(area);
		if (i>0) {
			filter['filterValues'].splice(i, 1);
		}
		// If we remove the last element, deactivate the filter alltogether
		else if (i==0) {
			filter['filterValues'].splice(i, 1);
			activeFilters.value.splice(filters.indexOf(filter), 1);
		}
		else {
			filter['filterValues'].push(area);
			activeFilters.value.push(filters.indexOf(filter));
		}
	}
});

// Reserved for the planned sub-filter feature (see the commented-out usage in the template)
// eslint-disable-next-line no-unused-vars
const subFiltersForFilter = (filter) => {
	return subFilters.filter( f => f.parent == filter.key && filter.filterValues.length > 0 && f.parentValue == filter.filterValues)
}

const selectEntry = (entry) => {
	bus.emit('did-select-item', entry)
}

const isFilterActive = (filter) => {
	return activeFilters.value.includes(filters.indexOf(filter));
}

const filteredData = computed(() => {
	// Collect all filterkeys, and their possible values
	let filterList = {};
	for (let index of activeFilters.value) {
		filterList[filters[index]['key']] = filters[index]['filterValues'];
	}
	return data.value.filter(useConditions(filterList));
});

// v-model support (Vue 3 uses modelValue / update:modelValue instead of "input")
watch(filteredData, (value) => {
	emit("update:modelValue", value);
}, { immediate: true });
</script>

<style scoped>
#DataFilter {
	width:50%;
	margin-right:30%;
	margin-left:20%;
	margin-top:30px;
}
/* The filter part */
[type="radio"]{
  display: none;
  z-index: 5;
  position: relative;
}

fieldset {
	padding: 0px 1em;
	text-align: left;
}


.active {
	border-color: #F00 ;
}

.segmented-control {
    display: inline-table;
    width: 90%;
    margin: 0.25em 1em;
    padding: 0;
}

.segmented-control__item {
    display: table-cell;
    margin: 0;
    padding: 0;
    list-style-type: none;
}

.segmented-control__input {
    position: absolute;
    visibility: hidden;
}

.segmented-control__label {
    display: block;
    margin: 0 -1px -1px 0; /* -1px margin removes double-thickness borders between items */
    padding: 1em .25em;

    border: 1px solid #ddd;

    font: 14px/1.5 sans-serif;
    text-align: center;

    cursor: pointer;
}

.segmented-control__label:hover {
    background: #fafafa;
}

.segmented-control__input:checked + .segmented-control__label {
    background: #eee;
    color: #333;
}

/* Data UL */
.userWrap {
  list-style-type: none;
  padding: 2%;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  flex-direction: row;
}
.user {
  padding: 10px;
  margin: 1% 0;
  border: 1px solid #ddd;
  border-radius: 3px;
  width: 30%;
  text-align: left;
}
h2.title {
  font-size: 1.3rem;
  font-weight: bold;
  margin: 0;
}
.language {
  display: block;
  font-size: 0.9rem;
}

</style>
