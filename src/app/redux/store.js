import { configureStore } from "@reduxjs/toolkit";
import blogInfoReducer from "./features/BlogInfoSlice";
import blogsReducer from "./features/blogsSlice";
import heroCarouselReducer from "./features/HeroCarouselSlice";
import productsReducer from "./features/ProductsSlice";
import productDetailReducer from "./features/ProductDetailSlice";
import collectionsReducer from "./features/CollectionsSlice";
import collectionItemReducer from "./features/CollectionItemSlice";
import collectionDetailReducer from "./features/CollectionDetailSlice";
import checkoutReducer from "./features/CheckoutSlice";
import cartReducer from "./features/CartSlice";
import paymentReducer from "./features/PaymentMethodSlice";
import checkoutAddressReducer from "./features/checkoutAddressSlice";
import NavbarReducer from "./features/NavbarSlice";
import cartContextReducer from "./features/CartContextSlice";
import searchBarReducer from "./features/SearchBarSlice";
import sigupReducer from "./features/SignUpSlice";
import authReducer from "./features/authSlice";
import { persistStore, persistReducer } from "redux-persist";
import PaymentSuccessModalReducer from "./features/PaymentSuccessModalSlice";
import newArrivalReducer from "./features/NewArrivalSlice";
import productCardsReducer from "./features/ProductCardsSlice";
import justForYouReducer from "./features/JustForYouSlice";
import storage from "redux-persist/lib/storage";
import {
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

const collectionPersistConfig = {
  key: "collectionDetail",
  storage,
  whitelist: ["wishlist"],
};

const paymentPersistConfig = {
  key: "paymentMethod",
  storage,
  whitelist: ["paymentCards"],
};

const blogsPersistConfig = {
  key: "blogs",
  storage,
  whitelist: ["wishlist"],
};

const newArrivalPersistConfig = {
  key: "newArrival",
  storage,
  whitelist: ["newArrivalProducts"],
};

const productCardsPersistConfig = {
  key: "productCards",
  storage,
  whitelist: ["productCards"],
};

const productsPersistConfig = {
  key: "products",
  storage,
  whitelist: ["products"],
};

const justForYouPersistConfig = {
  key: "justForYou",
  storage,
  whitelist: ["justForYouProducts"],
};

const cartPersistConfig = {
  key: "cart",
  storage,
  whitelist: ["items", "lastOrder"],
};

const persistedCollectionDetail = persistReducer(
  collectionPersistConfig,
  collectionDetailReducer,
);

const persistedpaymentReducer = persistReducer(
  paymentPersistConfig,
  paymentReducer,
);

const persistednewArrivalReducer = persistReducer(
  newArrivalPersistConfig,
  newArrivalReducer,
);

const persistedproductCardsReducer = persistReducer(
  productCardsPersistConfig,
  productCardsReducer,
);

const persistedblogsReducer = persistReducer(blogsPersistConfig, blogsReducer);

const persistedproductsReducer = persistReducer(
  productsPersistConfig,
  productsReducer,
);

const persistedjustForYouReducer = persistReducer(
  justForYouPersistConfig,
  justForYouReducer,
);

const persistedCartReducer = persistReducer(
  cartPersistConfig,
  cartReducer,
);

export const store = configureStore({
  reducer: {
    blogInfo: blogInfoReducer,
    blogs: persistedblogsReducer,
    hero: heroCarouselReducer,
    products: persistedproductsReducer,
    productsDetail: productDetailReducer,
    collections: collectionsReducer,
    collectionItem: collectionItemReducer,
    collectionDetail: persistedCollectionDetail,
    checkout: checkoutReducer,
    cart: persistedCartReducer,
    paymentMethod: persistedpaymentReducer,
    checkoutAddress: checkoutAddressReducer,
    navbar: NavbarReducer,
    cartContext: cartContextReducer,
    searchBar: searchBarReducer,
    signUp: sigupReducer,
    auth: authReducer,
    paymentSuccessModal: PaymentSuccessModalReducer,
    newArrival: persistednewArrivalReducer,
    productCards: persistedproductCardsReducer,
    justForYou: persistedjustForYouReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
