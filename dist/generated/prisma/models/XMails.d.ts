import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type XMailsModel = runtime.Types.Result.DefaultSelection<Prisma.$XMailsPayload>;
export type AggregateXMails = {
    _count: XMailsCountAggregateOutputType | null;
    _avg: XMailsAvgAggregateOutputType | null;
    _sum: XMailsSumAggregateOutputType | null;
    _min: XMailsMinAggregateOutputType | null;
    _max: XMailsMaxAggregateOutputType | null;
};
export type XMailsAvgAggregateOutputType = {
    MailClassement: number | null;
};
export type XMailsSumAggregateOutputType = {
    MailClassement: number | null;
};
export type XMailsMinAggregateOutputType = {
    PK_UUID: string | null;
    MailIDMessage: string | null;
    MailDe: string | null;
    MailA: string | null;
    MailDateEnvoi: Date | null;
    MailDateHeureEnvoi: string | null;
    MailDateHeureReception: string | null;
    MailObjet: string | null;
    MailCopieA: string | null;
    MailNomFichier: string | null;
    MailEdition: boolean | null;
    MailEnvoi: boolean | null;
    MailCorpsMessage: string | null;
    MailEntrantNonLu: boolean | null;
    MailClassement: number | null;
};
export type XMailsMaxAggregateOutputType = {
    PK_UUID: string | null;
    MailIDMessage: string | null;
    MailDe: string | null;
    MailA: string | null;
    MailDateEnvoi: Date | null;
    MailDateHeureEnvoi: string | null;
    MailDateHeureReception: string | null;
    MailObjet: string | null;
    MailCopieA: string | null;
    MailNomFichier: string | null;
    MailEdition: boolean | null;
    MailEnvoi: boolean | null;
    MailCorpsMessage: string | null;
    MailEntrantNonLu: boolean | null;
    MailClassement: number | null;
};
export type XMailsCountAggregateOutputType = {
    PK_UUID: number;
    MailIDMessage: number;
    MailDe: number;
    MailA: number;
    MailDateEnvoi: number;
    MailDateHeureEnvoi: number;
    MailDateHeureReception: number;
    MailObjet: number;
    MailCopieA: number;
    MailNomFichier: number;
    MailEdition: number;
    MailEnvoi: number;
    MailCorpsMessage: number;
    MailEntrantNonLu: number;
    MailClassement: number;
    _all: number;
};
export type XMailsAvgAggregateInputType = {
    MailClassement?: true;
};
export type XMailsSumAggregateInputType = {
    MailClassement?: true;
};
export type XMailsMinAggregateInputType = {
    PK_UUID?: true;
    MailIDMessage?: true;
    MailDe?: true;
    MailA?: true;
    MailDateEnvoi?: true;
    MailDateHeureEnvoi?: true;
    MailDateHeureReception?: true;
    MailObjet?: true;
    MailCopieA?: true;
    MailNomFichier?: true;
    MailEdition?: true;
    MailEnvoi?: true;
    MailCorpsMessage?: true;
    MailEntrantNonLu?: true;
    MailClassement?: true;
};
export type XMailsMaxAggregateInputType = {
    PK_UUID?: true;
    MailIDMessage?: true;
    MailDe?: true;
    MailA?: true;
    MailDateEnvoi?: true;
    MailDateHeureEnvoi?: true;
    MailDateHeureReception?: true;
    MailObjet?: true;
    MailCopieA?: true;
    MailNomFichier?: true;
    MailEdition?: true;
    MailEnvoi?: true;
    MailCorpsMessage?: true;
    MailEntrantNonLu?: true;
    MailClassement?: true;
};
export type XMailsCountAggregateInputType = {
    PK_UUID?: true;
    MailIDMessage?: true;
    MailDe?: true;
    MailA?: true;
    MailDateEnvoi?: true;
    MailDateHeureEnvoi?: true;
    MailDateHeureReception?: true;
    MailObjet?: true;
    MailCopieA?: true;
    MailNomFichier?: true;
    MailEdition?: true;
    MailEnvoi?: true;
    MailCorpsMessage?: true;
    MailEntrantNonLu?: true;
    MailClassement?: true;
    _all?: true;
};
export type XMailsAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XMailsWhereInput;
    orderBy?: Prisma.XMailsOrderByWithRelationInput | Prisma.XMailsOrderByWithRelationInput[];
    cursor?: Prisma.XMailsWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | XMailsCountAggregateInputType;
    _avg?: XMailsAvgAggregateInputType;
    _sum?: XMailsSumAggregateInputType;
    _min?: XMailsMinAggregateInputType;
    _max?: XMailsMaxAggregateInputType;
};
export type GetXMailsAggregateType<T extends XMailsAggregateArgs> = {
    [P in keyof T & keyof AggregateXMails]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateXMails[P]> : Prisma.GetScalarType<T[P], AggregateXMails[P]>;
};
export type XMailsGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XMailsWhereInput;
    orderBy?: Prisma.XMailsOrderByWithAggregationInput | Prisma.XMailsOrderByWithAggregationInput[];
    by: Prisma.XMailsScalarFieldEnum[] | Prisma.XMailsScalarFieldEnum;
    having?: Prisma.XMailsScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: XMailsCountAggregateInputType | true;
    _avg?: XMailsAvgAggregateInputType;
    _sum?: XMailsSumAggregateInputType;
    _min?: XMailsMinAggregateInputType;
    _max?: XMailsMaxAggregateInputType;
};
export type XMailsGroupByOutputType = {
    PK_UUID: string;
    MailIDMessage: string;
    MailDe: string;
    MailA: string;
    MailDateEnvoi: Date | null;
    MailDateHeureEnvoi: string;
    MailDateHeureReception: string;
    MailObjet: string;
    MailCopieA: string;
    MailNomFichier: string;
    MailEdition: boolean;
    MailEnvoi: boolean;
    MailCorpsMessage: string | null;
    MailEntrantNonLu: boolean;
    MailClassement: number;
    _count: XMailsCountAggregateOutputType | null;
    _avg: XMailsAvgAggregateOutputType | null;
    _sum: XMailsSumAggregateOutputType | null;
    _min: XMailsMinAggregateOutputType | null;
    _max: XMailsMaxAggregateOutputType | null;
};
export type GetXMailsGroupByPayload<T extends XMailsGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<XMailsGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof XMailsGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], XMailsGroupByOutputType[P]> : Prisma.GetScalarType<T[P], XMailsGroupByOutputType[P]>;
}>>;
export type XMailsWhereInput = {
    AND?: Prisma.XMailsWhereInput | Prisma.XMailsWhereInput[];
    OR?: Prisma.XMailsWhereInput[];
    NOT?: Prisma.XMailsWhereInput | Prisma.XMailsWhereInput[];
    PK_UUID?: Prisma.StringFilter<"XMails"> | string;
    MailIDMessage?: Prisma.StringFilter<"XMails"> | string;
    MailDe?: Prisma.StringFilter<"XMails"> | string;
    MailA?: Prisma.StringFilter<"XMails"> | string;
    MailDateEnvoi?: Prisma.DateTimeNullableFilter<"XMails"> | Date | string | null;
    MailDateHeureEnvoi?: Prisma.StringFilter<"XMails"> | string;
    MailDateHeureReception?: Prisma.StringFilter<"XMails"> | string;
    MailObjet?: Prisma.StringFilter<"XMails"> | string;
    MailCopieA?: Prisma.StringFilter<"XMails"> | string;
    MailNomFichier?: Prisma.StringFilter<"XMails"> | string;
    MailEdition?: Prisma.BoolFilter<"XMails"> | boolean;
    MailEnvoi?: Prisma.BoolFilter<"XMails"> | boolean;
    MailCorpsMessage?: Prisma.StringNullableFilter<"XMails"> | string | null;
    MailEntrantNonLu?: Prisma.BoolFilter<"XMails"> | boolean;
    MailClassement?: Prisma.IntFilter<"XMails"> | number;
};
export type XMailsOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MailIDMessage?: Prisma.SortOrder;
    MailDe?: Prisma.SortOrder;
    MailA?: Prisma.SortOrder;
    MailDateEnvoi?: Prisma.SortOrderInput | Prisma.SortOrder;
    MailDateHeureEnvoi?: Prisma.SortOrder;
    MailDateHeureReception?: Prisma.SortOrder;
    MailObjet?: Prisma.SortOrder;
    MailCopieA?: Prisma.SortOrder;
    MailNomFichier?: Prisma.SortOrder;
    MailEdition?: Prisma.SortOrder;
    MailEnvoi?: Prisma.SortOrder;
    MailCorpsMessage?: Prisma.SortOrderInput | Prisma.SortOrder;
    MailEntrantNonLu?: Prisma.SortOrder;
    MailClassement?: Prisma.SortOrder;
};
export type XMailsWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    MailIDMessage?: string;
    AND?: Prisma.XMailsWhereInput | Prisma.XMailsWhereInput[];
    OR?: Prisma.XMailsWhereInput[];
    NOT?: Prisma.XMailsWhereInput | Prisma.XMailsWhereInput[];
    MailDe?: Prisma.StringFilter<"XMails"> | string;
    MailA?: Prisma.StringFilter<"XMails"> | string;
    MailDateEnvoi?: Prisma.DateTimeNullableFilter<"XMails"> | Date | string | null;
    MailDateHeureEnvoi?: Prisma.StringFilter<"XMails"> | string;
    MailDateHeureReception?: Prisma.StringFilter<"XMails"> | string;
    MailObjet?: Prisma.StringFilter<"XMails"> | string;
    MailCopieA?: Prisma.StringFilter<"XMails"> | string;
    MailNomFichier?: Prisma.StringFilter<"XMails"> | string;
    MailEdition?: Prisma.BoolFilter<"XMails"> | boolean;
    MailEnvoi?: Prisma.BoolFilter<"XMails"> | boolean;
    MailCorpsMessage?: Prisma.StringNullableFilter<"XMails"> | string | null;
    MailEntrantNonLu?: Prisma.BoolFilter<"XMails"> | boolean;
    MailClassement?: Prisma.IntFilter<"XMails"> | number;
}, "PK_UUID" | "MailIDMessage">;
export type XMailsOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MailIDMessage?: Prisma.SortOrder;
    MailDe?: Prisma.SortOrder;
    MailA?: Prisma.SortOrder;
    MailDateEnvoi?: Prisma.SortOrderInput | Prisma.SortOrder;
    MailDateHeureEnvoi?: Prisma.SortOrder;
    MailDateHeureReception?: Prisma.SortOrder;
    MailObjet?: Prisma.SortOrder;
    MailCopieA?: Prisma.SortOrder;
    MailNomFichier?: Prisma.SortOrder;
    MailEdition?: Prisma.SortOrder;
    MailEnvoi?: Prisma.SortOrder;
    MailCorpsMessage?: Prisma.SortOrderInput | Prisma.SortOrder;
    MailEntrantNonLu?: Prisma.SortOrder;
    MailClassement?: Prisma.SortOrder;
    _count?: Prisma.XMailsCountOrderByAggregateInput;
    _avg?: Prisma.XMailsAvgOrderByAggregateInput;
    _max?: Prisma.XMailsMaxOrderByAggregateInput;
    _min?: Prisma.XMailsMinOrderByAggregateInput;
    _sum?: Prisma.XMailsSumOrderByAggregateInput;
};
export type XMailsScalarWhereWithAggregatesInput = {
    AND?: Prisma.XMailsScalarWhereWithAggregatesInput | Prisma.XMailsScalarWhereWithAggregatesInput[];
    OR?: Prisma.XMailsScalarWhereWithAggregatesInput[];
    NOT?: Prisma.XMailsScalarWhereWithAggregatesInput | Prisma.XMailsScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailIDMessage?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailDe?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailA?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailDateEnvoi?: Prisma.DateTimeNullableWithAggregatesFilter<"XMails"> | Date | string | null;
    MailDateHeureEnvoi?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailDateHeureReception?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailObjet?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailCopieA?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailNomFichier?: Prisma.StringWithAggregatesFilter<"XMails"> | string;
    MailEdition?: Prisma.BoolWithAggregatesFilter<"XMails"> | boolean;
    MailEnvoi?: Prisma.BoolWithAggregatesFilter<"XMails"> | boolean;
    MailCorpsMessage?: Prisma.StringNullableWithAggregatesFilter<"XMails"> | string | null;
    MailEntrantNonLu?: Prisma.BoolWithAggregatesFilter<"XMails"> | boolean;
    MailClassement?: Prisma.IntWithAggregatesFilter<"XMails"> | number;
};
export type XMailsCreateInput = {
    PK_UUID: string;
    MailIDMessage?: string;
    MailDe?: string;
    MailA?: string;
    MailDateEnvoi?: Date | string | null;
    MailDateHeureEnvoi?: string;
    MailDateHeureReception?: string;
    MailObjet?: string;
    MailCopieA?: string;
    MailNomFichier?: string;
    MailEdition?: boolean;
    MailEnvoi?: boolean;
    MailCorpsMessage?: string | null;
    MailEntrantNonLu?: boolean;
    MailClassement?: number;
};
export type XMailsUncheckedCreateInput = {
    PK_UUID: string;
    MailIDMessage?: string;
    MailDe?: string;
    MailA?: string;
    MailDateEnvoi?: Date | string | null;
    MailDateHeureEnvoi?: string;
    MailDateHeureReception?: string;
    MailObjet?: string;
    MailCopieA?: string;
    MailNomFichier?: string;
    MailEdition?: boolean;
    MailEnvoi?: boolean;
    MailCorpsMessage?: string | null;
    MailEntrantNonLu?: boolean;
    MailClassement?: number;
};
export type XMailsUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MailIDMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDe?: Prisma.StringFieldUpdateOperationsInput | string;
    MailA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    MailDateHeureEnvoi?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateHeureReception?: Prisma.StringFieldUpdateOperationsInput | string;
    MailObjet?: Prisma.StringFieldUpdateOperationsInput | string;
    MailCopieA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailNomFichier?: Prisma.StringFieldUpdateOperationsInput | string;
    MailEdition?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailEnvoi?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailCorpsMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MailEntrantNonLu?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailClassement?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XMailsUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MailIDMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDe?: Prisma.StringFieldUpdateOperationsInput | string;
    MailA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    MailDateHeureEnvoi?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateHeureReception?: Prisma.StringFieldUpdateOperationsInput | string;
    MailObjet?: Prisma.StringFieldUpdateOperationsInput | string;
    MailCopieA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailNomFichier?: Prisma.StringFieldUpdateOperationsInput | string;
    MailEdition?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailEnvoi?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailCorpsMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MailEntrantNonLu?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailClassement?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XMailsCreateManyInput = {
    PK_UUID: string;
    MailIDMessage?: string;
    MailDe?: string;
    MailA?: string;
    MailDateEnvoi?: Date | string | null;
    MailDateHeureEnvoi?: string;
    MailDateHeureReception?: string;
    MailObjet?: string;
    MailCopieA?: string;
    MailNomFichier?: string;
    MailEdition?: boolean;
    MailEnvoi?: boolean;
    MailCorpsMessage?: string | null;
    MailEntrantNonLu?: boolean;
    MailClassement?: number;
};
export type XMailsUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MailIDMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDe?: Prisma.StringFieldUpdateOperationsInput | string;
    MailA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    MailDateHeureEnvoi?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateHeureReception?: Prisma.StringFieldUpdateOperationsInput | string;
    MailObjet?: Prisma.StringFieldUpdateOperationsInput | string;
    MailCopieA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailNomFichier?: Prisma.StringFieldUpdateOperationsInput | string;
    MailEdition?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailEnvoi?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailCorpsMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MailEntrantNonLu?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailClassement?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XMailsUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MailIDMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDe?: Prisma.StringFieldUpdateOperationsInput | string;
    MailA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    MailDateHeureEnvoi?: Prisma.StringFieldUpdateOperationsInput | string;
    MailDateHeureReception?: Prisma.StringFieldUpdateOperationsInput | string;
    MailObjet?: Prisma.StringFieldUpdateOperationsInput | string;
    MailCopieA?: Prisma.StringFieldUpdateOperationsInput | string;
    MailNomFichier?: Prisma.StringFieldUpdateOperationsInput | string;
    MailEdition?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailEnvoi?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailCorpsMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MailEntrantNonLu?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MailClassement?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XMailsCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MailIDMessage?: Prisma.SortOrder;
    MailDe?: Prisma.SortOrder;
    MailA?: Prisma.SortOrder;
    MailDateEnvoi?: Prisma.SortOrder;
    MailDateHeureEnvoi?: Prisma.SortOrder;
    MailDateHeureReception?: Prisma.SortOrder;
    MailObjet?: Prisma.SortOrder;
    MailCopieA?: Prisma.SortOrder;
    MailNomFichier?: Prisma.SortOrder;
    MailEdition?: Prisma.SortOrder;
    MailEnvoi?: Prisma.SortOrder;
    MailCorpsMessage?: Prisma.SortOrder;
    MailEntrantNonLu?: Prisma.SortOrder;
    MailClassement?: Prisma.SortOrder;
};
export type XMailsAvgOrderByAggregateInput = {
    MailClassement?: Prisma.SortOrder;
};
export type XMailsMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MailIDMessage?: Prisma.SortOrder;
    MailDe?: Prisma.SortOrder;
    MailA?: Prisma.SortOrder;
    MailDateEnvoi?: Prisma.SortOrder;
    MailDateHeureEnvoi?: Prisma.SortOrder;
    MailDateHeureReception?: Prisma.SortOrder;
    MailObjet?: Prisma.SortOrder;
    MailCopieA?: Prisma.SortOrder;
    MailNomFichier?: Prisma.SortOrder;
    MailEdition?: Prisma.SortOrder;
    MailEnvoi?: Prisma.SortOrder;
    MailCorpsMessage?: Prisma.SortOrder;
    MailEntrantNonLu?: Prisma.SortOrder;
    MailClassement?: Prisma.SortOrder;
};
export type XMailsMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MailIDMessage?: Prisma.SortOrder;
    MailDe?: Prisma.SortOrder;
    MailA?: Prisma.SortOrder;
    MailDateEnvoi?: Prisma.SortOrder;
    MailDateHeureEnvoi?: Prisma.SortOrder;
    MailDateHeureReception?: Prisma.SortOrder;
    MailObjet?: Prisma.SortOrder;
    MailCopieA?: Prisma.SortOrder;
    MailNomFichier?: Prisma.SortOrder;
    MailEdition?: Prisma.SortOrder;
    MailEnvoi?: Prisma.SortOrder;
    MailCorpsMessage?: Prisma.SortOrder;
    MailEntrantNonLu?: Prisma.SortOrder;
    MailClassement?: Prisma.SortOrder;
};
export type XMailsSumOrderByAggregateInput = {
    MailClassement?: Prisma.SortOrder;
};
export type XMailsSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MailIDMessage?: boolean;
    MailDe?: boolean;
    MailA?: boolean;
    MailDateEnvoi?: boolean;
    MailDateHeureEnvoi?: boolean;
    MailDateHeureReception?: boolean;
    MailObjet?: boolean;
    MailCopieA?: boolean;
    MailNomFichier?: boolean;
    MailEdition?: boolean;
    MailEnvoi?: boolean;
    MailCorpsMessage?: boolean;
    MailEntrantNonLu?: boolean;
    MailClassement?: boolean;
}, ExtArgs["result"]["xMails"]>;
export type XMailsSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MailIDMessage?: boolean;
    MailDe?: boolean;
    MailA?: boolean;
    MailDateEnvoi?: boolean;
    MailDateHeureEnvoi?: boolean;
    MailDateHeureReception?: boolean;
    MailObjet?: boolean;
    MailCopieA?: boolean;
    MailNomFichier?: boolean;
    MailEdition?: boolean;
    MailEnvoi?: boolean;
    MailCorpsMessage?: boolean;
    MailEntrantNonLu?: boolean;
    MailClassement?: boolean;
}, ExtArgs["result"]["xMails"]>;
export type XMailsSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MailIDMessage?: boolean;
    MailDe?: boolean;
    MailA?: boolean;
    MailDateEnvoi?: boolean;
    MailDateHeureEnvoi?: boolean;
    MailDateHeureReception?: boolean;
    MailObjet?: boolean;
    MailCopieA?: boolean;
    MailNomFichier?: boolean;
    MailEdition?: boolean;
    MailEnvoi?: boolean;
    MailCorpsMessage?: boolean;
    MailEntrantNonLu?: boolean;
    MailClassement?: boolean;
}, ExtArgs["result"]["xMails"]>;
export type XMailsSelectScalar = {
    PK_UUID?: boolean;
    MailIDMessage?: boolean;
    MailDe?: boolean;
    MailA?: boolean;
    MailDateEnvoi?: boolean;
    MailDateHeureEnvoi?: boolean;
    MailDateHeureReception?: boolean;
    MailObjet?: boolean;
    MailCopieA?: boolean;
    MailNomFichier?: boolean;
    MailEdition?: boolean;
    MailEnvoi?: boolean;
    MailCorpsMessage?: boolean;
    MailEntrantNonLu?: boolean;
    MailClassement?: boolean;
};
export type XMailsOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MailIDMessage" | "MailDe" | "MailA" | "MailDateEnvoi" | "MailDateHeureEnvoi" | "MailDateHeureReception" | "MailObjet" | "MailCopieA" | "MailNomFichier" | "MailEdition" | "MailEnvoi" | "MailCorpsMessage" | "MailEntrantNonLu" | "MailClassement", ExtArgs["result"]["xMails"]>;
export type $XMailsPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "XMails";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MailIDMessage: string;
        MailDe: string;
        MailA: string;
        MailDateEnvoi: Date | null;
        MailDateHeureEnvoi: string;
        MailDateHeureReception: string;
        MailObjet: string;
        MailCopieA: string;
        MailNomFichier: string;
        MailEdition: boolean;
        MailEnvoi: boolean;
        MailCorpsMessage: string | null;
        MailEntrantNonLu: boolean;
        MailClassement: number;
    }, ExtArgs["result"]["xMails"]>;
    composites: {};
};
export type XMailsGetPayload<S extends boolean | null | undefined | XMailsDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$XMailsPayload, S>;
export type XMailsCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<XMailsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: XMailsCountAggregateInputType | true;
};
export interface XMailsDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['XMails'];
        meta: {
            name: 'XMails';
        };
    };
    findUnique<T extends XMailsFindUniqueArgs>(args: Prisma.SelectSubset<T, XMailsFindUniqueArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends XMailsFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, XMailsFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends XMailsFindFirstArgs>(args?: Prisma.SelectSubset<T, XMailsFindFirstArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends XMailsFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, XMailsFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends XMailsFindManyArgs>(args?: Prisma.SelectSubset<T, XMailsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends XMailsCreateArgs>(args: Prisma.SelectSubset<T, XMailsCreateArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends XMailsCreateManyArgs>(args?: Prisma.SelectSubset<T, XMailsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends XMailsCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, XMailsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends XMailsDeleteArgs>(args: Prisma.SelectSubset<T, XMailsDeleteArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends XMailsUpdateArgs>(args: Prisma.SelectSubset<T, XMailsUpdateArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends XMailsDeleteManyArgs>(args?: Prisma.SelectSubset<T, XMailsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends XMailsUpdateManyArgs>(args: Prisma.SelectSubset<T, XMailsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends XMailsUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, XMailsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends XMailsUpsertArgs>(args: Prisma.SelectSubset<T, XMailsUpsertArgs<ExtArgs>>): Prisma.Prisma__XMailsClient<runtime.Types.Result.GetResult<Prisma.$XMailsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends XMailsCountArgs>(args?: Prisma.Subset<T, XMailsCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], XMailsCountAggregateOutputType> : number>;
    aggregate<T extends XMailsAggregateArgs>(args: Prisma.Subset<T, XMailsAggregateArgs>): Prisma.PrismaPromise<GetXMailsAggregateType<T>>;
    groupBy<T extends XMailsGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: XMailsGroupByArgs['orderBy'];
    } : {
        orderBy?: XMailsGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, XMailsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetXMailsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: XMailsFieldRefs;
}
export interface Prisma__XMailsClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface XMailsFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailIDMessage: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailDe: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailA: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailDateEnvoi: Prisma.FieldRef<"XMails", 'DateTime'>;
    readonly MailDateHeureEnvoi: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailDateHeureReception: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailObjet: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailCopieA: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailNomFichier: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailEdition: Prisma.FieldRef<"XMails", 'Boolean'>;
    readonly MailEnvoi: Prisma.FieldRef<"XMails", 'Boolean'>;
    readonly MailCorpsMessage: Prisma.FieldRef<"XMails", 'String'>;
    readonly MailEntrantNonLu: Prisma.FieldRef<"XMails", 'Boolean'>;
    readonly MailClassement: Prisma.FieldRef<"XMails", 'Int'>;
}
export type XMailsFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    where: Prisma.XMailsWhereUniqueInput;
};
export type XMailsFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    where: Prisma.XMailsWhereUniqueInput;
};
export type XMailsFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    where?: Prisma.XMailsWhereInput;
    orderBy?: Prisma.XMailsOrderByWithRelationInput | Prisma.XMailsOrderByWithRelationInput[];
    cursor?: Prisma.XMailsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XMailsScalarFieldEnum | Prisma.XMailsScalarFieldEnum[];
};
export type XMailsFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    where?: Prisma.XMailsWhereInput;
    orderBy?: Prisma.XMailsOrderByWithRelationInput | Prisma.XMailsOrderByWithRelationInput[];
    cursor?: Prisma.XMailsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XMailsScalarFieldEnum | Prisma.XMailsScalarFieldEnum[];
};
export type XMailsFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    where?: Prisma.XMailsWhereInput;
    orderBy?: Prisma.XMailsOrderByWithRelationInput | Prisma.XMailsOrderByWithRelationInput[];
    cursor?: Prisma.XMailsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XMailsScalarFieldEnum | Prisma.XMailsScalarFieldEnum[];
};
export type XMailsCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XMailsCreateInput, Prisma.XMailsUncheckedCreateInput>;
};
export type XMailsCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XMailsCreateManyInput | Prisma.XMailsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XMailsCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    data: Prisma.XMailsCreateManyInput | Prisma.XMailsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XMailsUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XMailsUpdateInput, Prisma.XMailsUncheckedUpdateInput>;
    where: Prisma.XMailsWhereUniqueInput;
};
export type XMailsUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.XMailsUpdateManyMutationInput, Prisma.XMailsUncheckedUpdateManyInput>;
    where?: Prisma.XMailsWhereInput;
    limit?: number;
};
export type XMailsUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XMailsUpdateManyMutationInput, Prisma.XMailsUncheckedUpdateManyInput>;
    where?: Prisma.XMailsWhereInput;
    limit?: number;
};
export type XMailsUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    where: Prisma.XMailsWhereUniqueInput;
    create: Prisma.XOR<Prisma.XMailsCreateInput, Prisma.XMailsUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.XMailsUpdateInput, Prisma.XMailsUncheckedUpdateInput>;
};
export type XMailsDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
    where: Prisma.XMailsWhereUniqueInput;
};
export type XMailsDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XMailsWhereInput;
    limit?: number;
};
export type XMailsDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XMailsSelect<ExtArgs> | null;
    omit?: Prisma.XMailsOmit<ExtArgs> | null;
};
