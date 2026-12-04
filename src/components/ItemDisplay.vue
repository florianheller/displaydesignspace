<template>
	<div id="itemDisplay">
		<h1 class="itemTitle">{{item.title}}</h1>
		<ul v-for="(author,index) in item.authors"
			:key="index"
			id="authorList">
			<li class="author">{{author}}</li>
		</ul>
		<figure v-if="item.imageURL">
			<a :href="imageUrlForItem(item)">
			<img
			:src="item.imageURL"
			:key="item.name"
			id="thumbnail" >
			</a>
			<figcaption>Image source: {{imageSourceForItem(item)}}</figcaption>
		</figure>
		<table class="details" v-if="item.name">
			<tr>
				<td class="detail">Published</td>
				<td>{{item.published}}</td>
			</tr>
			<tr>
				<td class="detail">Year</td>
				<td>{{item.year}}</td>
			</tr>
			<tr>
				<td class="detail">URL</td>
				<td><a :href="item.url" target="_blank">{{item.url}}</a></td>
			</tr>
			<tr>
				<td class="detail">Location</td>
				<td>{{capitalize(item.location && item.location.toString())}}</td>
			</tr>
			<tr>
				<td class="detail">Type</td>
				<td>{{capitalize(item.type && item.type.toString())}}</td>
			</tr>
			<tr>
				<td class="detail">Subtype</td>
				<td>{{capitalize(item.subtype && item.subtype.toString())}}</td>
			</tr>
			<tr>
				<td class="detail">Audience</td>
				<td>{{capitalize(item.audience && item.audience.toString())}}</td>
			</tr>
			<tr>
				<td class="detail">Information Density</td>
				<td>{{capitalize(item.infodensity && item.infodensity.toString())}}</td>
			</tr>
			<tr>
				<td class="detail">Refresh Rate</td>
				<td>{{capitalize(item.refreshrate && item.refreshrate.toString())}}</td>
			</tr>
			<tr>
				<td class="detail">Persistence</td>
				<td>{{capitalize(item.persistence && item.persistence.toString())}}</td>
			</tr>
			<tr v-if="item.technology">
				<td class="detail" >Technology</td>
				<td>{{capitalize(item.technology.toString())}}</td>
			</tr>
		</table>
	</div>
</template>

<script>
import { ref } from 'vue'
import { bus } from '../bus'
import { capitalize } from '../filters'

export default {
	name: "ItemDisplay",
	setup() {
		const item = ref({})
		bus.on('did-select-item', (i) => {
			item.value = i
		})
		const imageSourceForItem = (i) => {
			return (i.imageSourceTitle) ? i.imageSourceTitle : i.url
		}
		const imageUrlForItem = (i) => {
			return (i.imageSource) ? i.imageSource : i.url
		}
		return { item, imageSourceForItem, imageUrlForItem, capitalize }
	}
};
</script>


<style scoped>
	#itemDisplay {
		width: 30%;
		position: fixed;
		top:45px;
		right:0;
		overflow-y: scroll;
		max-height: 95%;
	}
	#authorList {
		display: inline table;
		list-style-type: none;
		margin: 0.25em 1em;
		padding: 0;
	}
	#author {
		display: table-cell;
		padding: 0;
	}

	h1.itemTitle {
		font-size: 1.5rem;
		font-weight: bold;
		margin: 0;
	}

	table.details {
		margin:1em;
		text-align: left;
	}
	td.detail {
		font-weight: bold;
	}
	#thumbnail {
		display: block;
		width: 75%;
		margin: 1em auto 0 auto;
	}
	figcaption {
		font-size: 0.6rem;
		width: 75%;
		margin: 0 auto 0 auto;
	}
</style>
