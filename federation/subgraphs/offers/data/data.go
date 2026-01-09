package data

import "offers-subgraph/graph/model"

// OFFER_SECTIONS - Seções de ofertas
var OFFER_SECTIONS = []*model.OfferSection{
	{
		ID:    "offer-1",
		Title: "Ofertas da Semana",
		Products: []*model.Product{
			{
				ID: "prod-2",
			},
			{
				ID: "prod-4",
			},
			{
				ID: "prod-5",
			},
		},
	},
	{
		ID:    "offer-2",
		Title: "Promoções de Vacinas",
		Products: []*model.Product{
			{
				ID: "prod-6",
			},
		},
	},
}
