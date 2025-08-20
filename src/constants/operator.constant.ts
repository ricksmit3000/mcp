/* istanbul ignore file */

export const operatorListQuery = `query OperatorList(
  $size: Int
  $page: Int
  $search: String
	$filter: OperatorListFilter 
) {
  list: operatorList(
    size: $size
    page: $page
    search: $search
    filter: $filter
  ) {
    id
    name
    countries
    ranking_levels {
      high
      low
      medium
    }
    excluded_countries
  }
}`;

export const operatorQuery = `query OperatorById(
  $id:ID! 
) {
  item: operator(id: $id) {
    id
    name
    logo {
      thumbnail
      url
    }
    contact {
      email
      facebook
      phone
      properties
      twitter
      website
    }
    website
    countries
    excluded_countries
    ranking_levels {
      high
      low
      medium
    }
  }
}`;
