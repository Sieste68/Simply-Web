import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type DocumentsModel = runtime.Types.Result.DefaultSelection<Prisma.$DocumentsPayload>;
export type AggregateDocuments = {
    _count: DocumentsCountAggregateOutputType | null;
    _avg: DocumentsAvgAggregateOutputType | null;
    _sum: DocumentsSumAggregateOutputType | null;
    _min: DocumentsMinAggregateOutputType | null;
    _max: DocumentsMaxAggregateOutputType | null;
};
export type DocumentsAvgAggregateOutputType = {
    RefTable: number | null;
};
export type DocumentsSumAggregateOutputType = {
    RefTable: number | null;
};
export type DocumentsMinAggregateOutputType = {
    PK_UUID: string | null;
    RefTable: number | null;
    RefUUID: string | null;
    Nom: string | null;
    Doc: string | null;
    Extension: string | null;
};
export type DocumentsMaxAggregateOutputType = {
    PK_UUID: string | null;
    RefTable: number | null;
    RefUUID: string | null;
    Nom: string | null;
    Doc: string | null;
    Extension: string | null;
};
export type DocumentsCountAggregateOutputType = {
    PK_UUID: number;
    RefTable: number;
    RefUUID: number;
    Nom: number;
    Doc: number;
    Extension: number;
    _all: number;
};
export type DocumentsAvgAggregateInputType = {
    RefTable?: true;
};
export type DocumentsSumAggregateInputType = {
    RefTable?: true;
};
export type DocumentsMinAggregateInputType = {
    PK_UUID?: true;
    RefTable?: true;
    RefUUID?: true;
    Nom?: true;
    Doc?: true;
    Extension?: true;
};
export type DocumentsMaxAggregateInputType = {
    PK_UUID?: true;
    RefTable?: true;
    RefUUID?: true;
    Nom?: true;
    Doc?: true;
    Extension?: true;
};
export type DocumentsCountAggregateInputType = {
    PK_UUID?: true;
    RefTable?: true;
    RefUUID?: true;
    Nom?: true;
    Doc?: true;
    Extension?: true;
    _all?: true;
};
export type DocumentsAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DocumentsWhereInput;
    orderBy?: Prisma.DocumentsOrderByWithRelationInput | Prisma.DocumentsOrderByWithRelationInput[];
    cursor?: Prisma.DocumentsWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | DocumentsCountAggregateInputType;
    _avg?: DocumentsAvgAggregateInputType;
    _sum?: DocumentsSumAggregateInputType;
    _min?: DocumentsMinAggregateInputType;
    _max?: DocumentsMaxAggregateInputType;
};
export type GetDocumentsAggregateType<T extends DocumentsAggregateArgs> = {
    [P in keyof T & keyof AggregateDocuments]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateDocuments[P]> : Prisma.GetScalarType<T[P], AggregateDocuments[P]>;
};
export type DocumentsGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DocumentsWhereInput;
    orderBy?: Prisma.DocumentsOrderByWithAggregationInput | Prisma.DocumentsOrderByWithAggregationInput[];
    by: Prisma.DocumentsScalarFieldEnum[] | Prisma.DocumentsScalarFieldEnum;
    having?: Prisma.DocumentsScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: DocumentsCountAggregateInputType | true;
    _avg?: DocumentsAvgAggregateInputType;
    _sum?: DocumentsSumAggregateInputType;
    _min?: DocumentsMinAggregateInputType;
    _max?: DocumentsMaxAggregateInputType;
};
export type DocumentsGroupByOutputType = {
    PK_UUID: string;
    RefTable: number;
    RefUUID: string | null;
    Nom: string;
    Doc: string | null;
    Extension: string;
    _count: DocumentsCountAggregateOutputType | null;
    _avg: DocumentsAvgAggregateOutputType | null;
    _sum: DocumentsSumAggregateOutputType | null;
    _min: DocumentsMinAggregateOutputType | null;
    _max: DocumentsMaxAggregateOutputType | null;
};
export type GetDocumentsGroupByPayload<T extends DocumentsGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<DocumentsGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof DocumentsGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], DocumentsGroupByOutputType[P]> : Prisma.GetScalarType<T[P], DocumentsGroupByOutputType[P]>;
}>>;
export type DocumentsWhereInput = {
    AND?: Prisma.DocumentsWhereInput | Prisma.DocumentsWhereInput[];
    OR?: Prisma.DocumentsWhereInput[];
    NOT?: Prisma.DocumentsWhereInput | Prisma.DocumentsWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Documents"> | string;
    RefTable?: Prisma.IntFilter<"Documents"> | number;
    RefUUID?: Prisma.StringNullableFilter<"Documents"> | string | null;
    Nom?: Prisma.StringFilter<"Documents"> | string;
    Doc?: Prisma.StringNullableFilter<"Documents"> | string | null;
    Extension?: Prisma.StringFilter<"Documents"> | string;
    oneDocumentation?: Prisma.XOR<Prisma.DocumentationNullableScalarRelationFilter, Prisma.DocumentationWhereInput> | null;
};
export type DocumentsOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    RefTable?: Prisma.SortOrder;
    RefUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Doc?: Prisma.SortOrderInput | Prisma.SortOrder;
    Extension?: Prisma.SortOrder;
    oneDocumentation?: Prisma.DocumentationOrderByWithRelationInput;
};
export type DocumentsWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.DocumentsWhereInput | Prisma.DocumentsWhereInput[];
    OR?: Prisma.DocumentsWhereInput[];
    NOT?: Prisma.DocumentsWhereInput | Prisma.DocumentsWhereInput[];
    RefTable?: Prisma.IntFilter<"Documents"> | number;
    RefUUID?: Prisma.StringNullableFilter<"Documents"> | string | null;
    Nom?: Prisma.StringFilter<"Documents"> | string;
    Doc?: Prisma.StringNullableFilter<"Documents"> | string | null;
    Extension?: Prisma.StringFilter<"Documents"> | string;
    oneDocumentation?: Prisma.XOR<Prisma.DocumentationNullableScalarRelationFilter, Prisma.DocumentationWhereInput> | null;
}, "PK_UUID">;
export type DocumentsOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    RefTable?: Prisma.SortOrder;
    RefUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Doc?: Prisma.SortOrderInput | Prisma.SortOrder;
    Extension?: Prisma.SortOrder;
    _count?: Prisma.DocumentsCountOrderByAggregateInput;
    _avg?: Prisma.DocumentsAvgOrderByAggregateInput;
    _max?: Prisma.DocumentsMaxOrderByAggregateInput;
    _min?: Prisma.DocumentsMinOrderByAggregateInput;
    _sum?: Prisma.DocumentsSumOrderByAggregateInput;
};
export type DocumentsScalarWhereWithAggregatesInput = {
    AND?: Prisma.DocumentsScalarWhereWithAggregatesInput | Prisma.DocumentsScalarWhereWithAggregatesInput[];
    OR?: Prisma.DocumentsScalarWhereWithAggregatesInput[];
    NOT?: Prisma.DocumentsScalarWhereWithAggregatesInput | Prisma.DocumentsScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Documents"> | string;
    RefTable?: Prisma.IntWithAggregatesFilter<"Documents"> | number;
    RefUUID?: Prisma.StringNullableWithAggregatesFilter<"Documents"> | string | null;
    Nom?: Prisma.StringWithAggregatesFilter<"Documents"> | string;
    Doc?: Prisma.StringNullableWithAggregatesFilter<"Documents"> | string | null;
    Extension?: Prisma.StringWithAggregatesFilter<"Documents"> | string;
};
export type DocumentsCreateInput = {
    PK_UUID: string;
    RefTable?: number;
    Nom?: string;
    Doc?: string | null;
    Extension?: string;
    oneDocumentation?: Prisma.DocumentationCreateNestedOneWithoutAllDocumentsInput;
};
export type DocumentsUncheckedCreateInput = {
    PK_UUID: string;
    RefTable?: number;
    RefUUID?: string | null;
    Nom?: string;
    Doc?: string | null;
    Extension?: string;
};
export type DocumentsUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    RefTable?: Prisma.IntFieldUpdateOperationsInput | number;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Doc?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Extension?: Prisma.StringFieldUpdateOperationsInput | string;
    oneDocumentation?: Prisma.DocumentationUpdateOneWithoutAllDocumentsNestedInput;
};
export type DocumentsUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    RefTable?: Prisma.IntFieldUpdateOperationsInput | number;
    RefUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Doc?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Extension?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DocumentsCreateManyInput = {
    PK_UUID: string;
    RefTable?: number;
    RefUUID?: string | null;
    Nom?: string;
    Doc?: string | null;
    Extension?: string;
};
export type DocumentsUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    RefTable?: Prisma.IntFieldUpdateOperationsInput | number;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Doc?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Extension?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DocumentsUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    RefTable?: Prisma.IntFieldUpdateOperationsInput | number;
    RefUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Doc?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Extension?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DocumentsListRelationFilter = {
    every?: Prisma.DocumentsWhereInput;
    some?: Prisma.DocumentsWhereInput;
    none?: Prisma.DocumentsWhereInput;
};
export type DocumentsOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type DocumentsCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    RefTable?: Prisma.SortOrder;
    RefUUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Doc?: Prisma.SortOrder;
    Extension?: Prisma.SortOrder;
};
export type DocumentsAvgOrderByAggregateInput = {
    RefTable?: Prisma.SortOrder;
};
export type DocumentsMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    RefTable?: Prisma.SortOrder;
    RefUUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Doc?: Prisma.SortOrder;
    Extension?: Prisma.SortOrder;
};
export type DocumentsMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    RefTable?: Prisma.SortOrder;
    RefUUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Doc?: Prisma.SortOrder;
    Extension?: Prisma.SortOrder;
};
export type DocumentsSumOrderByAggregateInput = {
    RefTable?: Prisma.SortOrder;
};
export type DocumentsCreateNestedManyWithoutOneDocumentationInput = {
    create?: Prisma.XOR<Prisma.DocumentsCreateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput> | Prisma.DocumentsCreateWithoutOneDocumentationInput[] | Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput[];
    connectOrCreate?: Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput | Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput[];
    createMany?: Prisma.DocumentsCreateManyOneDocumentationInputEnvelope;
    connect?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
};
export type DocumentsUncheckedCreateNestedManyWithoutOneDocumentationInput = {
    create?: Prisma.XOR<Prisma.DocumentsCreateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput> | Prisma.DocumentsCreateWithoutOneDocumentationInput[] | Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput[];
    connectOrCreate?: Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput | Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput[];
    createMany?: Prisma.DocumentsCreateManyOneDocumentationInputEnvelope;
    connect?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
};
export type DocumentsUpdateManyWithoutOneDocumentationNestedInput = {
    create?: Prisma.XOR<Prisma.DocumentsCreateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput> | Prisma.DocumentsCreateWithoutOneDocumentationInput[] | Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput[];
    connectOrCreate?: Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput | Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput[];
    upsert?: Prisma.DocumentsUpsertWithWhereUniqueWithoutOneDocumentationInput | Prisma.DocumentsUpsertWithWhereUniqueWithoutOneDocumentationInput[];
    createMany?: Prisma.DocumentsCreateManyOneDocumentationInputEnvelope;
    set?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    disconnect?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    delete?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    connect?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    update?: Prisma.DocumentsUpdateWithWhereUniqueWithoutOneDocumentationInput | Prisma.DocumentsUpdateWithWhereUniqueWithoutOneDocumentationInput[];
    updateMany?: Prisma.DocumentsUpdateManyWithWhereWithoutOneDocumentationInput | Prisma.DocumentsUpdateManyWithWhereWithoutOneDocumentationInput[];
    deleteMany?: Prisma.DocumentsScalarWhereInput | Prisma.DocumentsScalarWhereInput[];
};
export type DocumentsUncheckedUpdateManyWithoutOneDocumentationNestedInput = {
    create?: Prisma.XOR<Prisma.DocumentsCreateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput> | Prisma.DocumentsCreateWithoutOneDocumentationInput[] | Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput[];
    connectOrCreate?: Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput | Prisma.DocumentsCreateOrConnectWithoutOneDocumentationInput[];
    upsert?: Prisma.DocumentsUpsertWithWhereUniqueWithoutOneDocumentationInput | Prisma.DocumentsUpsertWithWhereUniqueWithoutOneDocumentationInput[];
    createMany?: Prisma.DocumentsCreateManyOneDocumentationInputEnvelope;
    set?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    disconnect?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    delete?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    connect?: Prisma.DocumentsWhereUniqueInput | Prisma.DocumentsWhereUniqueInput[];
    update?: Prisma.DocumentsUpdateWithWhereUniqueWithoutOneDocumentationInput | Prisma.DocumentsUpdateWithWhereUniqueWithoutOneDocumentationInput[];
    updateMany?: Prisma.DocumentsUpdateManyWithWhereWithoutOneDocumentationInput | Prisma.DocumentsUpdateManyWithWhereWithoutOneDocumentationInput[];
    deleteMany?: Prisma.DocumentsScalarWhereInput | Prisma.DocumentsScalarWhereInput[];
};
export type DocumentsCreateWithoutOneDocumentationInput = {
    PK_UUID: string;
    RefTable?: number;
    Nom?: string;
    Doc?: string | null;
    Extension?: string;
};
export type DocumentsUncheckedCreateWithoutOneDocumentationInput = {
    PK_UUID: string;
    RefTable?: number;
    Nom?: string;
    Doc?: string | null;
    Extension?: string;
};
export type DocumentsCreateOrConnectWithoutOneDocumentationInput = {
    where: Prisma.DocumentsWhereUniqueInput;
    create: Prisma.XOR<Prisma.DocumentsCreateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput>;
};
export type DocumentsCreateManyOneDocumentationInputEnvelope = {
    data: Prisma.DocumentsCreateManyOneDocumentationInput | Prisma.DocumentsCreateManyOneDocumentationInput[];
    skipDuplicates?: boolean;
};
export type DocumentsUpsertWithWhereUniqueWithoutOneDocumentationInput = {
    where: Prisma.DocumentsWhereUniqueInput;
    update: Prisma.XOR<Prisma.DocumentsUpdateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedUpdateWithoutOneDocumentationInput>;
    create: Prisma.XOR<Prisma.DocumentsCreateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedCreateWithoutOneDocumentationInput>;
};
export type DocumentsUpdateWithWhereUniqueWithoutOneDocumentationInput = {
    where: Prisma.DocumentsWhereUniqueInput;
    data: Prisma.XOR<Prisma.DocumentsUpdateWithoutOneDocumentationInput, Prisma.DocumentsUncheckedUpdateWithoutOneDocumentationInput>;
};
export type DocumentsUpdateManyWithWhereWithoutOneDocumentationInput = {
    where: Prisma.DocumentsScalarWhereInput;
    data: Prisma.XOR<Prisma.DocumentsUpdateManyMutationInput, Prisma.DocumentsUncheckedUpdateManyWithoutOneDocumentationInput>;
};
export type DocumentsScalarWhereInput = {
    AND?: Prisma.DocumentsScalarWhereInput | Prisma.DocumentsScalarWhereInput[];
    OR?: Prisma.DocumentsScalarWhereInput[];
    NOT?: Prisma.DocumentsScalarWhereInput | Prisma.DocumentsScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Documents"> | string;
    RefTable?: Prisma.IntFilter<"Documents"> | number;
    RefUUID?: Prisma.StringNullableFilter<"Documents"> | string | null;
    Nom?: Prisma.StringFilter<"Documents"> | string;
    Doc?: Prisma.StringNullableFilter<"Documents"> | string | null;
    Extension?: Prisma.StringFilter<"Documents"> | string;
};
export type DocumentsCreateManyOneDocumentationInput = {
    PK_UUID: string;
    RefTable?: number;
    Nom?: string;
    Doc?: string | null;
    Extension?: string;
};
export type DocumentsUpdateWithoutOneDocumentationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    RefTable?: Prisma.IntFieldUpdateOperationsInput | number;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Doc?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Extension?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DocumentsUncheckedUpdateWithoutOneDocumentationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    RefTable?: Prisma.IntFieldUpdateOperationsInput | number;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Doc?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Extension?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DocumentsUncheckedUpdateManyWithoutOneDocumentationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    RefTable?: Prisma.IntFieldUpdateOperationsInput | number;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Doc?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Extension?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DocumentsSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    RefTable?: boolean;
    RefUUID?: boolean;
    Nom?: boolean;
    Doc?: boolean;
    Extension?: boolean;
    oneDocumentation?: boolean | Prisma.Documents$oneDocumentationArgs<ExtArgs>;
}, ExtArgs["result"]["documents"]>;
export type DocumentsSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    RefTable?: boolean;
    RefUUID?: boolean;
    Nom?: boolean;
    Doc?: boolean;
    Extension?: boolean;
    oneDocumentation?: boolean | Prisma.Documents$oneDocumentationArgs<ExtArgs>;
}, ExtArgs["result"]["documents"]>;
export type DocumentsSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    RefTable?: boolean;
    RefUUID?: boolean;
    Nom?: boolean;
    Doc?: boolean;
    Extension?: boolean;
    oneDocumentation?: boolean | Prisma.Documents$oneDocumentationArgs<ExtArgs>;
}, ExtArgs["result"]["documents"]>;
export type DocumentsSelectScalar = {
    PK_UUID?: boolean;
    RefTable?: boolean;
    RefUUID?: boolean;
    Nom?: boolean;
    Doc?: boolean;
    Extension?: boolean;
};
export type DocumentsOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "RefTable" | "RefUUID" | "Nom" | "Doc" | "Extension", ExtArgs["result"]["documents"]>;
export type DocumentsInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneDocumentation?: boolean | Prisma.Documents$oneDocumentationArgs<ExtArgs>;
};
export type DocumentsIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneDocumentation?: boolean | Prisma.Documents$oneDocumentationArgs<ExtArgs>;
};
export type DocumentsIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneDocumentation?: boolean | Prisma.Documents$oneDocumentationArgs<ExtArgs>;
};
export type $DocumentsPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Documents";
    objects: {
        oneDocumentation: Prisma.$DocumentationPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        RefTable: number;
        RefUUID: string | null;
        Nom: string;
        Doc: string | null;
        Extension: string;
    }, ExtArgs["result"]["documents"]>;
    composites: {};
};
export type DocumentsGetPayload<S extends boolean | null | undefined | DocumentsDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$DocumentsPayload, S>;
export type DocumentsCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<DocumentsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: DocumentsCountAggregateInputType | true;
};
export interface DocumentsDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Documents'];
        meta: {
            name: 'Documents';
        };
    };
    findUnique<T extends DocumentsFindUniqueArgs>(args: Prisma.SelectSubset<T, DocumentsFindUniqueArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends DocumentsFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, DocumentsFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends DocumentsFindFirstArgs>(args?: Prisma.SelectSubset<T, DocumentsFindFirstArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends DocumentsFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, DocumentsFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends DocumentsFindManyArgs>(args?: Prisma.SelectSubset<T, DocumentsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends DocumentsCreateArgs>(args: Prisma.SelectSubset<T, DocumentsCreateArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends DocumentsCreateManyArgs>(args?: Prisma.SelectSubset<T, DocumentsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends DocumentsCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, DocumentsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends DocumentsDeleteArgs>(args: Prisma.SelectSubset<T, DocumentsDeleteArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends DocumentsUpdateArgs>(args: Prisma.SelectSubset<T, DocumentsUpdateArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends DocumentsDeleteManyArgs>(args?: Prisma.SelectSubset<T, DocumentsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends DocumentsUpdateManyArgs>(args: Prisma.SelectSubset<T, DocumentsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends DocumentsUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, DocumentsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends DocumentsUpsertArgs>(args: Prisma.SelectSubset<T, DocumentsUpsertArgs<ExtArgs>>): Prisma.Prisma__DocumentsClient<runtime.Types.Result.GetResult<Prisma.$DocumentsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends DocumentsCountArgs>(args?: Prisma.Subset<T, DocumentsCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], DocumentsCountAggregateOutputType> : number>;
    aggregate<T extends DocumentsAggregateArgs>(args: Prisma.Subset<T, DocumentsAggregateArgs>): Prisma.PrismaPromise<GetDocumentsAggregateType<T>>;
    groupBy<T extends DocumentsGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: DocumentsGroupByArgs['orderBy'];
    } : {
        orderBy?: DocumentsGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, DocumentsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDocumentsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: DocumentsFieldRefs;
}
export interface Prisma__DocumentsClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneDocumentation<T extends Prisma.Documents$oneDocumentationArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Documents$oneDocumentationArgs<ExtArgs>>): Prisma.Prisma__DocumentationClient<runtime.Types.Result.GetResult<Prisma.$DocumentationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface DocumentsFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Documents", 'String'>;
    readonly RefTable: Prisma.FieldRef<"Documents", 'Int'>;
    readonly RefUUID: Prisma.FieldRef<"Documents", 'String'>;
    readonly Nom: Prisma.FieldRef<"Documents", 'String'>;
    readonly Doc: Prisma.FieldRef<"Documents", 'String'>;
    readonly Extension: Prisma.FieldRef<"Documents", 'String'>;
}
export type DocumentsFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where: Prisma.DocumentsWhereUniqueInput;
};
export type DocumentsFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where: Prisma.DocumentsWhereUniqueInput;
};
export type DocumentsFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where?: Prisma.DocumentsWhereInput;
    orderBy?: Prisma.DocumentsOrderByWithRelationInput | Prisma.DocumentsOrderByWithRelationInput[];
    cursor?: Prisma.DocumentsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DocumentsScalarFieldEnum | Prisma.DocumentsScalarFieldEnum[];
};
export type DocumentsFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where?: Prisma.DocumentsWhereInput;
    orderBy?: Prisma.DocumentsOrderByWithRelationInput | Prisma.DocumentsOrderByWithRelationInput[];
    cursor?: Prisma.DocumentsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DocumentsScalarFieldEnum | Prisma.DocumentsScalarFieldEnum[];
};
export type DocumentsFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where?: Prisma.DocumentsWhereInput;
    orderBy?: Prisma.DocumentsOrderByWithRelationInput | Prisma.DocumentsOrderByWithRelationInput[];
    cursor?: Prisma.DocumentsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DocumentsScalarFieldEnum | Prisma.DocumentsScalarFieldEnum[];
};
export type DocumentsCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DocumentsCreateInput, Prisma.DocumentsUncheckedCreateInput>;
};
export type DocumentsCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.DocumentsCreateManyInput | Prisma.DocumentsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type DocumentsCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    data: Prisma.DocumentsCreateManyInput | Prisma.DocumentsCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.DocumentsIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type DocumentsUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DocumentsUpdateInput, Prisma.DocumentsUncheckedUpdateInput>;
    where: Prisma.DocumentsWhereUniqueInput;
};
export type DocumentsUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.DocumentsUpdateManyMutationInput, Prisma.DocumentsUncheckedUpdateManyInput>;
    where?: Prisma.DocumentsWhereInput;
    limit?: number;
};
export type DocumentsUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DocumentsUpdateManyMutationInput, Prisma.DocumentsUncheckedUpdateManyInput>;
    where?: Prisma.DocumentsWhereInput;
    limit?: number;
    include?: Prisma.DocumentsIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type DocumentsUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where: Prisma.DocumentsWhereUniqueInput;
    create: Prisma.XOR<Prisma.DocumentsCreateInput, Prisma.DocumentsUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.DocumentsUpdateInput, Prisma.DocumentsUncheckedUpdateInput>;
};
export type DocumentsDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
    where: Prisma.DocumentsWhereUniqueInput;
};
export type DocumentsDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DocumentsWhereInput;
    limit?: number;
};
export type Documents$oneDocumentationArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentationSelect<ExtArgs> | null;
    omit?: Prisma.DocumentationOmit<ExtArgs> | null;
    include?: Prisma.DocumentationInclude<ExtArgs> | null;
    where?: Prisma.DocumentationWhereInput;
};
export type DocumentsDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DocumentsSelect<ExtArgs> | null;
    omit?: Prisma.DocumentsOmit<ExtArgs> | null;
    include?: Prisma.DocumentsInclude<ExtArgs> | null;
};
