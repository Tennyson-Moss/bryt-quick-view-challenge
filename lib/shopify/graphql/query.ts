export const getShop = `#graphql
  query getShop {
    shop {
      name
      description
    }
  }
` as const;
export const getCollectionProducts = `#graphql
  query getCollectionProducts {
    collection(handle: "all") {
      products(first: 10) {
        nodes {
          title
          handle
          featuredImage {
            url
            altText
          }
          priceRange {
            minVariantPrice {
              amount
            }
          }
        }
      }
    }
  }
` as const;
export const getCollections = `#graphql
  query getCollections {
    collections(first: 20) {
      nodes {
        title
        handle
      }
    }
  }
` as const;

export const getProduct = `#graphql
  query getProduct($handle: String!) {
    product(handle: $handle) {
      title
      description
      featuredImage {
        url
      }
      options {
        name
        values
      }
      variants(first: 50) {
        nodes {
          availableForSale
          selectedOptions {
            name
            value
          }
          price {
            amount
          }
          image {
            url
          }
        }
      }
    }
  }
` as const;