// Sample data used in demo mode (before Supabase is connected). Generated — edit the shop in the Studio instead.
export const DEMO = {
 "settings": [
  {
   "id": 1,
   "content": {
    "focus_piece": "field-jacket"
   }
  }
 ],
 "sections": [
  {
   "id": "899878cf-79f8-57cb-87b7-04dc82d1ef7b",
   "name": "Outerwear",
   "slug": "outerwear",
   "intro": "Jackets, coats and vests cut from textiles worth keeping.",
   "sort": 1,
   "visible": true
  },
  {
   "id": "a81deab4-4931-5b29-9f3f-9564bf8cfa17",
   "name": "Children",
   "slug": "children",
   "intro": "Small coats for small people, often cut from the same quilt as a parent’s.",
   "sort": 2,
   "visible": true
  },
  {
   "id": "22c5f704-ed48-5917-aeda-214f0db0aa1a",
   "name": "Leather & Cases",
   "slug": "leather-and-cases",
   "intro": "Duffels and guitar cases, built to be carried for decades.",
   "sort": 3,
   "visible": true
  },
  {
   "id": "f5585c3f-ce6d-580c-8ff3-fb36934d3509",
   "name": "Bags",
   "slug": "bags",
   "intro": "Quilted handbags and totes.",
   "sort": 4,
   "visible": true
  }
 ],
 "measurement_sets": [
  {
   "id": "9b43bdb9-8aec-5237-ae75-4ebaf10f0010",
   "name": "Adult garment",
   "intro": "Measure a jacket you already love, laid flat. Not sure? Choose a size and we will take it from there.",
   "fields": [
    {
     "key": "size",
     "label": "Size",
     "type": "select",
     "options": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2X",
      "3X"
     ],
     "required": true
    },
    {
     "key": "length",
     "label": "Length, collar to hem",
     "help": "Straight down the back",
     "type": "number",
     "unit": "in",
     "required": true
    },
    {
     "key": "sleeve",
     "label": "Sleeve, shoulder to wrist",
     "type": "number",
     "unit": "in",
     "required": true
    }
   ]
  },
  {
   "id": "36eb76e4-72d1-59f6-8f1a-c9f0a169dd38",
   "name": "Child garment",
   "intro": "Children grow fast. Tell us their usual size and height, and we will cut a little room to grow.",
   "fields": [
    {
     "key": "size",
     "label": "Usual size",
     "type": "select",
     "options": [
      "2T",
      "3T",
      "4T",
      "5",
      "6",
      "7",
      "8",
      "10",
      "12",
      "14"
     ],
     "required": true
    },
    {
     "key": "height",
     "label": "Height",
     "type": "number",
     "unit": "in",
     "required": false
    },
    {
     "key": "length",
     "label": "Length, collar to hem",
     "type": "number",
     "unit": "in",
     "required": false
    },
    {
     "key": "sleeve",
     "label": "Sleeve, shoulder to wrist",
     "type": "number",
     "unit": "in",
     "required": false
    }
   ]
  },
  {
   "id": "260661fd-f326-50ed-b2a6-21b6c5517559",
   "name": "Guitar case",
   "intro": "Give us the make and model, or measure the instrument itself.",
   "fields": [
    {
     "key": "instrument",
     "label": "Instrument make and model",
     "type": "text",
     "required": true
    },
    {
     "key": "body_length",
     "label": "Overall length",
     "type": "number",
     "unit": "in",
     "required": false
    },
    {
     "key": "lower_bout",
     "label": "Widest point (lower bout)",
     "type": "number",
     "unit": "in",
     "required": false
    },
    {
     "key": "depth",
     "label": "Depth at the deepest point",
     "type": "number",
     "unit": "in",
     "required": false
    }
   ]
  }
 ],
 "categories": [
  {
   "id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "section_id": "899878cf-79f8-57cb-87b7-04dc82d1ef7b",
   "name": "Jacket",
   "slug": "jacket",
   "description": "",
   "base_price": 75,
   "image_url": "assets/seed/merch21.jpg",
   "uses_textile": true,
   "measurement_set_id": "9b43bdb9-8aec-5237-ae75-4ebaf10f0010",
   "sort": 1,
   "active": true
  },
  {
   "id": "23fe984f-4ca1-5f11-ac9e-caf48069cbc2",
   "section_id": "899878cf-79f8-57cb-87b7-04dc82d1ef7b",
   "name": "Coat",
   "slug": "coat",
   "description": "",
   "base_price": 75,
   "image_url": "assets/seed/merch16.jpg",
   "uses_textile": true,
   "measurement_set_id": "9b43bdb9-8aec-5237-ae75-4ebaf10f0010",
   "sort": 2,
   "active": true
  },
  {
   "id": "67d078ac-9b1a-55a4-9fa3-fb2bb9256356",
   "section_id": "899878cf-79f8-57cb-87b7-04dc82d1ef7b",
   "name": "Vest",
   "slug": "vest",
   "description": "",
   "base_price": 50,
   "image_url": "assets/seed/merch2.jpg",
   "uses_textile": true,
   "measurement_set_id": "9b43bdb9-8aec-5237-ae75-4ebaf10f0010",
   "sort": 3,
   "active": true
  },
  {
   "id": "db6dac2f-c0ee-5a48-957d-7f46c8356d4a",
   "section_id": "a81deab4-4931-5b29-9f3f-9564bf8cfa17",
   "name": "Child’s jacket",
   "slug": "childs-jacket",
   "description": "",
   "base_price": null,
   "image_url": "assets/seed/merch6.jpg",
   "uses_textile": true,
   "measurement_set_id": "36eb76e4-72d1-59f6-8f1a-c9f0a169dd38",
   "sort": 1,
   "active": true
  },
  {
   "id": "d77b6889-0086-5e3d-9335-dabefcbfd4aa",
   "section_id": "a81deab4-4931-5b29-9f3f-9564bf8cfa17",
   "name": "Child’s coat",
   "slug": "childs-coat",
   "description": "",
   "base_price": null,
   "image_url": null,
   "uses_textile": true,
   "measurement_set_id": "36eb76e4-72d1-59f6-8f1a-c9f0a169dd38",
   "sort": 2,
   "active": true
  },
  {
   "id": "45a8116c-4581-5967-a009-11cd5dea2655",
   "section_id": "a81deab4-4931-5b29-9f3f-9564bf8cfa17",
   "name": "Child’s vest",
   "slug": "childs-vest",
   "description": "",
   "base_price": null,
   "image_url": null,
   "uses_textile": true,
   "measurement_set_id": "36eb76e4-72d1-59f6-8f1a-c9f0a169dd38",
   "sort": 3,
   "active": true
  },
  {
   "id": "ca24fd3a-a777-5cd2-b42e-7fde9c814413",
   "section_id": "22c5f704-ed48-5917-aeda-214f0db0aa1a",
   "name": "Leather duffel",
   "slug": "leather-duffel",
   "description": "Tell us how you travel and what it needs to carry.",
   "base_price": null,
   "image_url": null,
   "uses_textile": false,
   "measurement_set_id": null,
   "sort": 1,
   "active": true
  },
  {
   "id": "eaab19c5-9003-5cdf-9a35-5d688a0fc388",
   "section_id": "22c5f704-ed48-5917-aeda-214f0db0aa1a",
   "name": "Guitar case",
   "slug": "guitar-case",
   "description": "Made to fit your instrument exactly.",
   "base_price": null,
   "image_url": null,
   "uses_textile": false,
   "measurement_set_id": "260661fd-f326-50ed-b2a6-21b6c5517559",
   "sort": 2,
   "active": true
  },
  {
   "id": "96973e5a-9baa-58e0-a170-be3386096d9f",
   "section_id": "f5585c3f-ce6d-580c-8ff3-fb36934d3509",
   "name": "Handbag",
   "slug": "handbag",
   "description": "",
   "base_price": 50,
   "image_url": "assets/seed/merch1.jpg",
   "uses_textile": true,
   "measurement_set_id": null,
   "sort": 1,
   "active": true
  }
 ],
 "option_groups": [
  {
   "id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565",
   "name": "Collar",
   "help": "",
   "multi": false,
   "required": true,
   "sort": 1
  },
  {
   "id": "6f379379-d168-5e94-a619-fb923065f6b6",
   "name": "Closure",
   "help": "",
   "multi": false,
   "required": true,
   "sort": 2
  },
  {
   "id": "36307256-2ae2-5fbe-9310-35972543bcaa",
   "name": "Pockets",
   "help": "Choose any. Patch and welt pockets cannot share a front.",
   "multi": true,
   "required": true,
   "sort": 3
  },
  {
   "id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6",
   "name": "Lining",
   "help": "",
   "multi": false,
   "required": true,
   "sort": 4
  }
 ],
 "options": [
  {
   "id": "63f06e2d-69f9-53f6-815e-891756f634c0",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565",
   "name": "Shirt collar",
   "price": 0,
   "image_url": "assets/options/collar-standard.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 1,
   "active": true
  },
  {
   "id": "4d49e19b-5307-5bfe-a8b5-64f06608582b",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565",
   "name": "Mandarin",
   "price": 0,
   "image_url": "assets/options/collar-stand.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 2,
   "active": true
  },
  {
   "id": "9bdcaf03-cb45-57dd-bded-990f0621aa39",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565",
   "name": "Rounded",
   "price": 10,
   "image_url": "assets/options/collar-peterpan.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 3,
   "active": true
  },
  {
   "id": "ecb2442c-edc5-557e-8eb3-091e57a104ea",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565",
   "name": "Hood",
   "price": 20,
   "image_url": "assets/options/collar-hood.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 4,
   "active": true
  },
  {
   "id": "7a699f64-3fe3-5e5a-b628-8d9749fe7bc8",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565",
   "name": "Bound, no collar",
   "price": 0,
   "image_url": "assets/options/collar-none.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 5,
   "active": true
  },
  {
   "id": "313e3313-2b84-52b1-9bf5-204ff010b9c6",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6",
   "name": "Buttons",
   "price": 0,
   "image_url": "assets/options/closure-buttons.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 1,
   "active": true
  },
  {
   "id": "781ef18d-ae07-51e5-912d-c12ca4317f87",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6",
   "name": "Zipper",
   "price": 0,
   "image_url": "assets/options/closure-zipper.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 2,
   "active": true
  },
  {
   "id": "68751a83-3732-5e71-946b-1a75ae42229b",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6",
   "name": "Snaps",
   "price": 5,
   "image_url": "assets/options/closure-snaps.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 3,
   "active": true
  },
  {
   "id": "e8b29f14-3dfb-502a-aaca-07e00a689b52",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6",
   "name": "Fabric ties",
   "price": 10,
   "image_url": "assets/options/closure-fabric-ties.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 4,
   "active": true
  },
  {
   "id": "e4e06215-1bee-57b6-8fd2-219551142abd",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6",
   "name": "Open front",
   "price": 0,
   "image_url": "assets/options/no-closure.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 5,
   "active": true
  },
  {
   "id": "59e0bfe7-99cb-52d8-8d26-479ef58922c0",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa",
   "name": "Chest",
   "price": 10,
   "image_url": "assets/options/pocket-chest.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 1,
   "active": true
  },
  {
   "id": "7702eaad-72b2-5c65-a3af-9d97f54d5f6d",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa",
   "name": "Inside",
   "price": 10,
   "image_url": "assets/options/pocket-inside.png",
   "exclusive_tag": null,
   "is_none": false,
   "sort": 2,
   "active": true
  },
  {
   "id": "695c5ee8-d711-5dc9-adc4-884a00cc89e8",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa",
   "name": "Patch",
   "price": 10,
   "image_url": "assets/options/pocket-patch.png",
   "exclusive_tag": "front",
   "is_none": false,
   "sort": 3,
   "active": true
  },
  {
   "id": "776e4e0e-c668-5406-bf13-501e3edbd798",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa",
   "name": "Welt",
   "price": 20,
   "image_url": "assets/options/pocket-welt.png",
   "exclusive_tag": "front",
   "is_none": false,
   "sort": 4,
   "active": true
  },
  {
   "id": "9bfad570-5989-5d3e-8aea-8eba3e1deeb2",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa",
   "name": "No pockets",
   "price": 0,
   "image_url": "assets/options/no-pockets.png",
   "exclusive_tag": null,
   "is_none": true,
   "sort": 5,
   "active": true
  },
  {
   "id": "48a0f5ce-214a-548a-a08a-c583312e1a4c",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6",
   "name": "Cotton",
   "price": 35,
   "image_url": null,
   "exclusive_tag": null,
   "is_none": false,
   "sort": 1,
   "active": true
  },
  {
   "id": "3b8db61c-a119-5146-b9bb-8fcd3a83744b",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6",
   "name": "Satin",
   "price": 35,
   "image_url": null,
   "exclusive_tag": null,
   "is_none": false,
   "sort": 2,
   "active": true
  },
  {
   "id": "2335412b-097b-5bc6-a9a0-accc172b6c1f",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6",
   "name": "Fleece",
   "price": 45,
   "image_url": null,
   "exclusive_tag": null,
   "is_none": false,
   "sort": 3,
   "active": true
  },
  {
   "id": "953ae654-9736-597e-96bb-883b24264502",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6",
   "name": "Unlined",
   "price": 0,
   "image_url": null,
   "exclusive_tag": null,
   "is_none": false,
   "sort": 4,
   "active": true
  }
 ],
 "category_option_groups": [
  {
   "id": "c968d83c-d774-5c2b-8ebb-6a73298a3757",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565"
  },
  {
   "id": "0c118ebe-7f73-5cfa-9a02-6473302722ff",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6"
  },
  {
   "id": "5b025863-ae90-58d0-a664-30459c01fbb7",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa"
  },
  {
   "id": "8885a9aa-0b1d-52ff-958f-89741b1e3099",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "9db0ffb9-6442-5d67-97ae-610d4babeb49",
   "category_id": "23fe984f-4ca1-5f11-ac9e-caf48069cbc2",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565"
  },
  {
   "id": "e4572b44-778f-5ac9-b99c-202638012108",
   "category_id": "23fe984f-4ca1-5f11-ac9e-caf48069cbc2",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6"
  },
  {
   "id": "393811c9-4872-520e-b0f4-5b1baa3c98e7",
   "category_id": "23fe984f-4ca1-5f11-ac9e-caf48069cbc2",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa"
  },
  {
   "id": "f05b94c7-3516-5a2d-8d8a-13266a1326c6",
   "category_id": "23fe984f-4ca1-5f11-ac9e-caf48069cbc2",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "13909606-f28a-5012-b9f4-76dd80624df9",
   "category_id": "67d078ac-9b1a-55a4-9fa3-fb2bb9256356",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565"
  },
  {
   "id": "1e15f633-0316-5a11-b8d8-2b334896cc1e",
   "category_id": "67d078ac-9b1a-55a4-9fa3-fb2bb9256356",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6"
  },
  {
   "id": "4bb58374-783a-5e71-b946-ad4814dada16",
   "category_id": "67d078ac-9b1a-55a4-9fa3-fb2bb9256356",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa"
  },
  {
   "id": "079c513d-f8aa-55bd-a1ef-f9e97da00d36",
   "category_id": "67d078ac-9b1a-55a4-9fa3-fb2bb9256356",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "9bf461b5-fe51-5ec9-9554-7d9b52655739",
   "category_id": "db6dac2f-c0ee-5a48-957d-7f46c8356d4a",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565"
  },
  {
   "id": "7fd1acd1-845d-5333-ad37-fe945711fd6d",
   "category_id": "db6dac2f-c0ee-5a48-957d-7f46c8356d4a",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6"
  },
  {
   "id": "40f0ced8-769e-52d3-a7cf-4c2b22f9a000",
   "category_id": "db6dac2f-c0ee-5a48-957d-7f46c8356d4a",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa"
  },
  {
   "id": "f89fe36c-1d9f-58a5-8d14-f956181c73b6",
   "category_id": "db6dac2f-c0ee-5a48-957d-7f46c8356d4a",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "c1477298-3135-5e36-9080-e53332dd85a3",
   "category_id": "d77b6889-0086-5e3d-9335-dabefcbfd4aa",
   "group_id": "6d4c9b13-a261-593e-ae33-6d7b2f0a8565"
  },
  {
   "id": "9d316641-704a-52ed-a99a-5b0228d656dc",
   "category_id": "d77b6889-0086-5e3d-9335-dabefcbfd4aa",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6"
  },
  {
   "id": "150549a3-d05a-56d9-942e-9529d45821d2",
   "category_id": "d77b6889-0086-5e3d-9335-dabefcbfd4aa",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa"
  },
  {
   "id": "2c04b28b-68d2-5159-83da-48ba7debcebe",
   "category_id": "d77b6889-0086-5e3d-9335-dabefcbfd4aa",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "cde34a95-45a4-5f9c-bca8-e72d25214f59",
   "category_id": "45a8116c-4581-5967-a009-11cd5dea2655",
   "group_id": "6f379379-d168-5e94-a619-fb923065f6b6"
  },
  {
   "id": "cdc4cd6f-9dac-5066-ace1-f22265f89e41",
   "category_id": "45a8116c-4581-5967-a009-11cd5dea2655",
   "group_id": "36307256-2ae2-5fbe-9310-35972543bcaa"
  },
  {
   "id": "77075c98-5c80-5516-85c2-f23c88d8536d",
   "category_id": "45a8116c-4581-5967-a009-11cd5dea2655",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "88558de4-bf49-58df-a0e0-780b7e9e7e89",
   "category_id": "ca24fd3a-a777-5cd2-b42e-7fde9c814413",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "4bb10440-2b2f-5e2e-ade8-c9fb67d75cdd",
   "category_id": "eaab19c5-9003-5cdf-9a35-5d688a0fc388",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  },
  {
   "id": "9e0912be-371b-574e-91c3-c519c2da5d43",
   "category_id": "96973e5a-9baa-58e0-a170-be3386096d9f",
   "group_id": "cc6b5a45-0329-5f9c-b737-3c55ba37f5e6"
  }
 ],
 "textiles": [
  {
   "id": "07078e2f-11df-53e2-96e0-e09664845d47",
   "name": "Archive No. 01",
   "description": "",
   "image_url": "assets/seed/quilt-1.jpg",
   "price": 55,
   "available": true,
   "sort": 1
  },
  {
   "id": "b7420e98-5002-5870-b6b4-9e75fd120e3d",
   "name": "Archive No. 02",
   "description": "",
   "image_url": "assets/seed/quilt-2.jpg",
   "price": 55,
   "available": true,
   "sort": 2
  },
  {
   "id": "b0c63543-efee-56a7-8960-43ea06bcc11e",
   "name": "Archive No. 03",
   "description": "",
   "image_url": "assets/seed/quilt-3.jpg",
   "price": 55,
   "available": true,
   "sort": 3
  },
  {
   "id": "cf7ff0d9-d932-5e31-8414-bf7a23331308",
   "name": "Archive No. 04",
   "description": "",
   "image_url": "assets/seed/quilt-4.jpg",
   "price": 55,
   "available": true,
   "sort": 4
  },
  {
   "id": "e7a18bad-52b1-5ba1-9323-fa0740c37c46",
   "name": "Archive No. 05",
   "description": "",
   "image_url": "assets/seed/quilt-5.jpg",
   "price": 55,
   "available": true,
   "sort": 5
  },
  {
   "id": "2182347a-3b8b-5d2b-abb8-20451a9d6c39",
   "name": "Archive No. 06",
   "description": "",
   "image_url": "assets/seed/quilt-6.jpg",
   "price": 55,
   "available": true,
   "sort": 6
  },
  {
   "id": "077a6f94-6a4f-59c5-9639-7fb9171d2a61",
   "name": "Archive No. 07",
   "description": "",
   "image_url": "assets/seed/quilt-7.jpg",
   "price": 55,
   "available": true,
   "sort": 7
  }
 ],
 "pieces": [
  {
   "id": "cae52c43-3abc-594a-9744-a4cb02d1631b",
   "slug": "rust-patchwork-overcoat",
   "title": "The Rust Patchwork Overcoat",
   "category_id": "23fe984f-4ca1-5f11-ac9e-caf48069cbc2",
   "lead": "Rust, chocolate and cream blocks, cut long, with turned-back cuffs that show the inside.",
   "textile": "Vintage patchwork quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [
    {
     "label": "Silhouette",
     "value": "Knee-length overcoat"
    },
    {
     "label": "Collar",
     "value": "None, bound neckline"
    },
    {
     "label": "Pockets",
     "value": "Two patch pockets"
    }
   ],
   "images": [
    "assets/seed/merch16.jpg",
    "assets/seed/merch17.jpg"
   ],
   "made_on": "",
   "featured": true,
   "commissionable": true,
   "published": true,
   "sort": 1
  },
  {
   "id": "3010d97a-6381-533f-af17-3bebd36b5e77",
   "slug": "field-jacket",
   "title": "The Field Jacket",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "lead": "A worn leather shell, and inside, a tartan you only show to people you trust.",
   "textile": "Leather, tartan lining",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [
    {
     "label": "Shell",
     "value": "Distressed brown leather"
    },
    {
     "label": "Lining",
     "value": "Yellow and navy tartan"
    }
   ],
   "images": [
    "assets/seed/merch10.jpg"
   ],
   "made_on": "",
   "featured": true,
   "commissionable": true,
   "published": true,
   "sort": 2
  },
  {
   "id": "52cefe9c-d8bc-5539-b1e8-abd1b33226ab",
   "slug": "blue-star-jacket",
   "title": "The Blue Star Jacket",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "lead": "Indigo stars scattered across a white ground.",
   "textile": "Pieced star quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch27.jpg"
   ],
   "made_on": "",
   "featured": true,
   "commissionable": true,
   "published": true,
   "sort": 3
  },
  {
   "id": "ad7afdd0-eaec-564e-9e7a-7a02de674a93",
   "slug": "regatta-chore-jacket",
   "title": "The Regatta Chore Jacket",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "lead": "Bold stripes in cream, primary colours and black.",
   "textile": "Striped blanket",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch21.jpg",
    "assets/seed/merch18.jpg"
   ],
   "made_on": "",
   "featured": true,
   "commissionable": true,
   "published": true,
   "sort": 4
  },
  {
   "id": "c2196832-60c2-5197-b8ee-7a4717723478",
   "slug": "bridge-coat",
   "title": "The Bridge Coat",
   "category_id": "23fe984f-4ca1-5f11-ac9e-caf48069cbc2",
   "lead": "A long cream patchwork coat, made for evening walks.",
   "textile": "Pieced cotton quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch3.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 5
  },
  {
   "id": "7366ac90-0e1a-5c42-8afc-196177d44a55",
   "slug": "garden-jacket",
   "title": "The Garden Jacket",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "lead": "Sage and rose florals, with a rounded collar and pieced patch pockets.",
   "textile": "Floral cotton quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [
    {
     "label": "Collar",
     "value": "Rounded"
    },
    {
     "label": "Pockets",
     "value": "Patch"
    }
   ],
   "images": [
    "assets/seed/merch25.jpg",
    "assets/seed/merch23.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 6
  },
  {
   "id": "8a862107-c91d-5e44-9b08-cef6d1d0f416",
   "slug": "rose-star-jacket",
   "title": "The Rose Star Jacket",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "lead": "Pink and gold star blocks with a rounded collar.",
   "textile": "Pieced star quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch22.jpg",
    "assets/seed/merch26.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 7
  },
  {
   "id": "a09bd554-3a76-588b-ae76-55875446aab9",
   "slug": "linen-ruffle-jacket",
   "title": "The Linen Ruffle Jacket",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "lead": "Oat linen with a ruffled seam down the back.",
   "textile": "Linen",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch24.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 8
  },
  {
   "id": "3f12ea8b-a0cc-5119-8194-e8fcc0879ed3",
   "slug": "cream-embroidered-jacket",
   "title": "The Cream Embroidered Jacket",
   "category_id": "69902a3f-847b-553d-82ef-29c8389fb89f",
   "lead": "Cream on cream, with embroidered flowers.",
   "textile": "Embroidered whole-cloth quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch9.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 9
  },
  {
   "id": "ac510293-c38b-5ab6-b99f-19b42ff31e32",
   "slug": "tie-front-vest",
   "title": "The Tie-Front Vest",
   "category_id": "67d078ac-9b1a-55a4-9fa3-fb2bb9256356",
   "lead": "Bow-tie blocks, bound in blue, closed with fabric ties.",
   "textile": "Bow-tie block quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [
    {
     "label": "Closure",
     "value": "Fabric ties"
    }
   ],
   "images": [
    "assets/seed/merch2.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 10
  },
  {
   "id": "4d32655a-ce0f-53a5-8f6e-ddab113449ac",
   "slug": "parent-and-child-jackets",
   "title": "Parent & Child Jackets",
   "category_id": "db6dac2f-c0ee-5a48-957d-7f46c8356d4a",
   "lead": "Two jackets from one quilt: one for the parent, one for the child.",
   "textile": "Floral cotton quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch6.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 11
  },
  {
   "id": "a043f562-825c-5dfa-9d19-263556fd5ad4",
   "slug": "market-bag",
   "title": "The Market Bag",
   "category_id": "96973e5a-9baa-58e0-a170-be3386096d9f",
   "lead": "A slouchy shoulder bag in faded florals.",
   "textile": "Floral cotton quilt",
   "story_textile": "",
   "story_technique": "",
   "quote": "",
   "details": [],
   "images": [
    "assets/seed/merch1.jpg"
   ],
   "made_on": "",
   "featured": false,
   "commissionable": true,
   "published": true,
   "sort": 12
  }
 ],
 "commissions": []
};
