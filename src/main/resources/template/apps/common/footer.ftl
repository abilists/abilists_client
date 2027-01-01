	<style>
	span.space-left  {
		padding-left: 17px;
	}
	span.space-right  {
		padding-right: 17px;
	}
	</style>

	<hr style="border-color: #bfbfbf;">
	<footer>
		<div class="row">
			<div class="col-sm-5">
				<span  class="space-left">Copyright © 2017 Abilists.com.</span>
				<a href="mailto:abilists@gmail.com"><span class="space-one">abilists@gmail.com</span></a>
			</div>
			<div class="col-sm-2" style="text-align: center;">
				<a href="http://www.abilists.com" target="_blank"><img width="20" alt="image" src="${configBean.contextPath?if_exists}/static/apps/img/abilists/icon.png?20180102"></a>
			</div>
			<div class="col-sm-5" style="text-align: right;">
				<a href="${configBean.apiURL?if_exists}/home/plugins"><span class="space-right"><@spring.message "navi.title.plugins"/></span></a>
<#--			<a href="${configBean.apiURL?if_exists}/home/pricing"><span class="space-right"><@spring.message "navi.title.price"/></span></a> -->
				<a href="https://twitter.com/abilists" target="_blank"><span class="space-right"><@spring.message "navi.title.twitter"/></span></a>
				<a href="http://abilist.blogspot.com/" target="_blank"><span class="space-right"><@spring.message "navi.title.blog"/></span></a>
				<a href="${configBean.contextPath?if_exists}/about/"><span class="space-right"><@spring.message "navi.title.about"/></span></a>
			</div>
		</div>
		<br>
	</footer>
